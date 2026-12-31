/**
 * Google Gemini client and shared tool-loop helpers for every AI feature.
 * SERVER-ONLY — the API key must never reach the browser. Import this only
 * from route handlers and other files under src/lib/ai.
 */
import {
  ApiError,
  GoogleGenAI,
  type Content,
  type FunctionDeclaration,
  type Part,
} from "@google/genai";
import * as z from "zod/v4";

/** One model id per feature, so each can be retuned independently. */
export const AI_MODELS = {
  menuOnboarding: "gemini-3.5-flash-lite",
  menuAssistant: "gemini-3.5-flash-lite",
  menuWriting: "gemini-3.5-flash-lite",
  ownerAssistant: "gemini-3.5-flash-lite",
} as const;

let cached: GoogleGenAI | null = null;

/** Null when GEMINI_API_KEY is unset — callers answer 503 instead of crashing. */
export function getGeminiClient(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) return null;
  if (!cached) {
    cached = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return cached;
}

export function isAiRateLimitError(err: unknown): boolean {
  return err instanceof ApiError && err.status === 429;
}

export function isAiApiError(err: unknown): boolean {
  return err instanceof ApiError;
}

export type GeminiTool = {
  name: string;
  description: string;
  declaration: FunctionDeclaration;
  parse: (args: unknown) => unknown;
  run: (args: unknown) => Promise<string> | string;
};

/**
 * Wraps a Zod v4 schema + handler into a Gemini FunctionDeclaration that also
 * exposes `.parse()` and `.run()` for unit tests.
 */
export function createGeminiTool<TSchema extends z.ZodType>(opts: {
  name: string;
  description: string;
  inputSchema: TSchema;
  run: (args: z.infer<TSchema>) => Promise<string> | string;
}): GeminiTool {
  const jsonSchema = z.toJSONSchema(opts.inputSchema) as Record<string, unknown>;
  delete jsonSchema.$schema;

  return {
    name: opts.name,
    description: opts.description,
    declaration: {
      name: opts.name,
      description: opts.description,
      parametersJsonSchema: jsonSchema,
    },
    parse: (args: unknown) => opts.inputSchema.parse(args),
    run: (args: unknown) => opts.run(args as z.infer<TSchema>),
  };
}

export type ToolLoopResult = {
  text: string;
  stopReason: string | null;
  usage: { input: number; output: number };
};

/**
 * Executes a multi-turn Gemini tool-calling loop up to `maxIterations` or
 * `timeoutMs`, returning the final text, finish reason, and cumulative tokens.
 */
export async function runGeminiToolLoop(opts: {
  client: GoogleGenAI;
  model: string;
  systemInstruction: string;
  tools: GeminiTool[];
  contents: Content[];
  maxIterations: number;
  timeoutMs: number;
}): Promise<ToolLoopResult> {
  const { client, model, systemInstruction, tools, maxIterations, timeoutMs } = opts;
  const contents: Content[] = [...opts.contents];
  const toolMap = new Map(tools.map((t) => [t.name, t]));
  const functionDeclarations = tools.map((t) => t.declaration);

  const deadline = Date.now() + timeoutMs;
  const usage = { input: 0, output: 0 };
  let lastText = "";
  let stopReason: string | null = null;

  for (let i = 0; i < maxIterations; i++) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;

    const response = await client.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction,
        maxOutputTokens: 4096,
        tools: [{ functionDeclarations }],
        abortSignal: AbortSignal.timeout(remaining),
      },
    });

    usage.input += response.usageMetadata?.promptTokenCount ?? 0;
    usage.output += response.usageMetadata?.candidatesTokenCount ?? 0;
    const candidate = response.candidates?.[0];
    stopReason = candidate?.finishReason ? String(candidate.finishReason) : null;
    lastText = (response.text ?? "").trim();

    const calls = response.functionCalls;
    if (!calls || calls.length === 0) {
      return { text: lastText, stopReason, usage };
    }

    if (candidate?.content) {
      contents.push(candidate.content);
    }

    const responseParts: Part[] = await Promise.all(
      calls.map(async (call) => {
        const name = call.name ?? "";
        const tool = toolMap.get(name);
        let resultText: string;
        if (!tool) {
          resultText = `Unknown tool: ${name}`;
        } else {
          try {
            const parsed = tool.parse(call.args ?? {});
            resultText = await tool.run(parsed);
          } catch (err) {
            resultText = err instanceof Error ? err.message : "Tool execution failed.";
          }
        }
        return {
          functionResponse: {
            name,
            id: call.id,
            response: { output: resultText },
          },
        };
      })
    );

    contents.push({ role: "user", parts: responseParts });
  }

  return { text: lastText, stopReason, usage };
}
