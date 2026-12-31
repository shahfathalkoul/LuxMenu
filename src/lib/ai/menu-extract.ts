/**
 * The single model call behind AI menu import. SERVER-ONLY.
 *
 * Shared by POST /api/ai/menu-extract and the offline eval
 * (evals/menu-extract), so the eval measures exactly the prompt, schema and
 * parameters that production uses.
 *
 * Gemini API errors (rate limits, 5xx, timeouts) are thrown for the caller
 * to map; every model-level outcome is returned as a typed result.
 */
import type { GoogleGenAI } from "@google/genai";
import * as z from "zod/v4";
import { AI_MODELS } from "@/lib/ai/client";
import {
  EXTRACTION_SYSTEM_PROMPT,
  ExtractionSchema,
  type Extraction,
} from "@/lib/ai/menu-onboarding";
import type { MenuImportFailureCode } from "@/types";

export type MenuMediaType =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/gif"
  | "application/pdf";

export type ExtractUsage = { inputTokens: number; outputTokens: number };

export type ExtractFailureCode = Exclude<MenuImportFailureCode, "AI_BUSY" | "AI_ERROR">;

export type ExtractResult =
  | { ok: true; extraction: Extraction; usage: ExtractUsage; stopReason: string | null }
  | { ok: false; code: ExtractFailureCode; usage: ExtractUsage; stopReason: string | null; detail?: string };

const extractionJsonSchema = (() => {
  const s = z.toJSONSchema(ExtractionSchema) as Record<string, unknown>;
  delete s.$schema;
  return s;
})();

export async function extractMenu(
  client: GoogleGenAI,
  bytes: Uint8Array,
  mediaType: MenuMediaType
): Promise<ExtractResult> {
  const base64 = Buffer.from(bytes).toString("base64");

  const response = await client.models.generateContent({
    model: AI_MODELS.menuOnboarding,
    contents: [
      {
        role: "user",
        parts: [
          { inlineData: { mimeType: mediaType, data: base64 } },
          { text: "Extract every dish from this <menu_document>." },
        ],
      },
    ],
    config: {
      systemInstruction: EXTRACTION_SYSTEM_PROMPT,
      maxOutputTokens: 16_384,
      responseMimeType: "application/json",
      responseJsonSchema: extractionJsonSchema,
      abortSignal: AbortSignal.timeout(110_000),
    },
  });

  const usage: ExtractUsage = {
    inputTokens: response.usageMetadata?.promptTokenCount ?? 0,
    outputTokens: response.usageMetadata?.candidatesTokenCount ?? 0,
  };
  const finishReason = response.candidates?.[0]?.finishReason
    ? String(response.candidates[0].finishReason)
    : null;

  if (finishReason === "SAFETY" || finishReason === "RECITATION" || finishReason === "PROHIBITED_CONTENT") {
    return { ok: false, code: "AI_DECLINED", usage, stopReason: finishReason };
  }
  if (finishReason === "MAX_TOKENS") {
    return { ok: false, code: "MENU_TOO_LONG", usage, stopReason: finishReason };
  }

  const text = response.text ?? "";
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, code: "PARSE_ERROR", usage, stopReason: finishReason, detail: text.slice(0, 500) };
  }

  const parsed = ExtractionSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      code: "SCHEMA_ERROR",
      usage,
      stopReason: finishReason,
      detail: JSON.stringify(parsed.error.issues.slice(0, 5)),
    };
  }

  if (!parsed.data.isMenu) return { ok: false, code: "NOT_A_MENU", usage, stopReason: finishReason };

  return { ok: true, extraction: parsed.data, usage, stopReason: finishReason };
}
