import "server-only";

export class GeminiApiError extends Error {
  public status: number;
  public retryable: boolean;

  constructor(message: string, status = 500, retryable = false) {
    super(message);
    this.name = "GeminiApiError";
    this.status = status;
    this.retryable = retryable;
  }
}

export interface GeminiPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string; // base64
  };
}

export interface GeminiJsonRequest {
  systemInstruction?: string;
  parts: GeminiPart[];
  responseSchema: Record<string, unknown>;
  temperature?: number;
  maxOutputTokens?: number;
}

export interface GeminiJsonResponse<T> {
  data: T;
  modelUsed: string;
}

function getModelFallbackChain(): string[] {
  const configured = process.env.GEMINI_MODEL?.trim();
  const defaults = [
    "gemini-3.5-flash-lite",
    "gemini-3-flash-preview",
    "gemini-3.1-flash-lite",
  ];
  if (configured) {
    return [configured, ...defaults.filter((m) => m !== configured)];
  }
  return defaults;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractTextFromCandidate(json: Record<string, unknown>): string {
  const candidates = json.candidates as
    | Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }>
    | undefined;
  const parts = candidates?.[0]?.content?.parts ?? [];
  const textParts = parts
    .filter((p) => !p.thought && typeof p.text === "string")
    .map((p) => p.text as string);
  if (textParts.length === 0) {
    throw new GeminiApiError("Gemini returned an empty response.", 502, true);
  }
  return textParts.join("").trim();
}

export async function generateGeminiJson<T>(
  req: GeminiJsonRequest
): Promise<GeminiJsonResponse<T>> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new GeminiApiError(
      "GEMINI_API_KEY is not configured on the server. Add it to .env.local or Vercel Environment Variables.",
      500,
      false
    );
  }

  const models = getModelFallbackChain();
  let lastError: GeminiApiError | null = null;

  for (const model of models) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const body: Record<string, unknown> = {
      contents: [
        {
          role: "user",
          parts: req.parts,
        },
      ],
      generationConfig: {
        temperature: req.temperature ?? 0.65,
        maxOutputTokens: req.maxOutputTokens ?? 4096,
        responseMimeType: "application/json",
        responseSchema: req.responseSchema,
      },
    };

    if (req.systemInstruction) {
      body.systemInstruction = {
        parts: [{ text: req.systemInstruction }],
      };
    }

    // Retry transient rate limits/overloads up to 2 attempts per model
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          cache: "no-store",
        });

        if (res.ok) {
          const payload = (await res.json()) as Record<string, unknown>;
          const rawText = extractTextFromCandidate(payload);
          const cleaned = rawText
            .replace(/^```json\s*/i, "")
            .replace(/```\s*$/i, "")
            .trim();
          const parsed = JSON.parse(cleaned) as T;
          return { data: parsed, modelUsed: model };
        }

        const errBody = await res.text().catch(() => "");
        let msg = `Gemini API error (${res.status})`;
        try {
          const parsedErr = JSON.parse(errBody) as {
            error?: { message?: string };
          };
          if (parsedErr.error?.message) {
            msg = parsedErr.error.message;
          }
        } catch {
          if (errBody) msg = errBody.slice(0, 220);
        }

        const retryable = res.status === 429 || res.status === 503 || res.status === 500;
        lastError = new GeminiApiError(msg, res.status, retryable);

        if (res.status === 404) {
          // Model unavailable for this key, immediately try next model in fallback chain
          break;
        }
        if (retryable && attempt === 0) {
          await sleep(850);
          continue;
        }
        break;
      } catch (err) {
        if (err instanceof GeminiApiError) {
          lastError = err;
        } else if (err instanceof SyntaxError) {
          lastError = new GeminiApiError(
            "Model returned malformed JSON. Please retry.",
            502,
            true
          );
        } else {
          lastError = new GeminiApiError(
            err instanceof Error ? err.message : "Network error reaching Gemini.",
            502,
            true
          );
        }
        if (attempt === 0) {
          await sleep(600);
          continue;
        }
      }
    }
  }

  throw (
    lastError ??
    new GeminiApiError("Unable to reach Gemini API right now.", 502, true)
  );
}
