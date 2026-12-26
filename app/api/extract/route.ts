import { NextResponse } from "next/server";
import JSZip from "jszip";
import mammoth from "mammoth";
import { GeminiApiError, generateGeminiJson } from "@/lib/gemini";

export const maxDuration = 45;

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

const MULTIMODAL_EXTRACT_SCHEMA = {
  type: "OBJECT",
  properties: {
    hook: { type: "STRING" },
    body: { type: "STRING" },
    cta: { type: "STRING" },
    visualNotes: { type: "STRING" },
    summary: { type: "STRING" },
  },
  required: ["hook", "body", "cta", "visualNotes", "summary"],
};

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)));
}

async function extractPptxText(buffer: Buffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const slideFiles = Object.keys(zip.files)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
    .sort((a, b) => {
      const na = Number(a.match(/slide(\d+)\.xml/i)?.[1] ?? 0);
      const nb = Number(b.match(/slide(\d+)\.xml/i)?.[1] ?? 0);
      return na - nb;
    });

  if (slideFiles.length === 0) {
    throw new Error("No slide content found inside this PPTX file.");
  }

  const sections: string[] = [];
  for (const slidePath of slideFiles) {
    const xml = await zip.files[slidePath].async("string");
    const slideNum = slidePath.match(/slide(\d+)\.xml/i)?.[1] ?? "?";
    const runs = Array.from(xml.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g)).map(
      (m) => decodeXmlEntities(m[1]).trim()
    );
    const cleaned = runs.filter(Boolean).join(" ");
    if (cleaned) {
      sections.push(`[Slide ${slideNum}] ${cleaned}`);
    }
  }
  return sections.join("\n\n");
}

function splitPlainTextToFields(rawText: string) {
  const trimmed = rawText.replace(/\r\n/g, "\n").trim();
  const lines = trimmed
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const hook = lines[0] ?? "";
  const lastLine = lines.length > 1 ? lines[lines.length - 1] : "";
  const looksLikeCta =
    /\b(cta|click|buy|book|shop|link in bio|dm|sign up|comment|save|follow|subscribe|try|download)\b/i.test(
      lastLine
    );
  const cta = looksLikeCta ? lastLine.replace(/^cta\s*:\s*/i, "") : "";
  const bodyLines = looksLikeCta ? lines.slice(0, -1) : lines;
  return {
    hook,
    body: bodyLines.join("\n"),
    cta,
    visualNotes: "",
    summary: `Extracted ${trimmed.split(/\s+/).filter(Boolean).length} words.`,
    rawText: trimmed,
  };
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No file uploaded. Please attach a supported document or image." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        {
          error: `File is too large (${(file.size / 1024 / 1024).toFixed(
            1
          )} MB). Max allowed size is 10 MB.`,
        },
        { status: 413 }
      );
    }

    const fileName = file.name || "upload";
    const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // .txt — plain decode
    if (ext === "txt" || file.type === "text/plain") {
      const text = buffer.toString("utf-8");
      const fields = splitPlainTextToFields(text);
      return NextResponse.json({
        fileName,
        fileSize: file.size,
        fileType: "TXT",
        ...fields,
      });
    }

    // .docx — mammoth extraction
    if (
      ext === "docx" ||
      file.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      const result = await mammoth.extractRawText({ buffer });
      const text = result.value || "";
      if (!text.trim()) {
        return NextResponse.json(
          { error: "Could not find readable text inside that DOCX file." },
          { status: 422 }
        );
      }
      const fields = splitPlainTextToFields(text);
      return NextResponse.json({
        fileName,
        fileSize: file.size,
        fileType: "DOCX",
        ...fields,
      });
    }

    // .pptx — lightweight JSZip XML slide text extraction
    if (
      ext === "pptx" ||
      file.type ===
        "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    ) {
      const text = await extractPptxText(buffer);
      if (!text.trim()) {
        return NextResponse.json(
          { error: "Could not find readable text inside that PPTX deck." },
          { status: 422 }
        );
      }
      // Optionally structure cleanly with Gemini if short enough; otherwise split deterministically
      try {
        const { data } = await generateGeminiJson<{
          hook: string;
          body: string;
          cta: string;
          visualNotes: string;
          summary: string;
        }>({
          systemInstruction:
            "You extract marketing scripts, briefs, hooks, CTAs, and visual notes from presentation slides for ThreeSec. Preserve exact wording where possible.",
          parts: [
            {
              text: `Extract the core creative script/brief from these PPTX slides:\n\n${text.slice(
                0,
                16000
              )}\n\nReturn hook (first attention line), body (full consolidated script/talking points without losing key lines), cta (if present), visualNotes (shot/layout/design cues), and a 1-sentence summary.`,
            },
          ],
          responseSchema: MULTIMODAL_EXTRACT_SCHEMA,
          temperature: 0.2,
          maxOutputTokens: 2048,
        });
        return NextResponse.json({
          fileName,
          fileSize: file.size,
          fileType: "PPTX",
          ...data,
          rawText: text,
        });
      } catch {
        const fields = splitPlainTextToFields(text);
        return NextResponse.json({
          fileName,
          fileSize: file.size,
          fileType: "PPTX",
          ...fields,
        });
      }
    }

    // .pdf and Images — Gemini Multimodal Vision API
    const supportedMimeMap: Record<string, string> = {
      pdf: "application/pdf",
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      webp: "image/webp",
    };
    const resolvedMime =
      supportedMimeMap[ext] ||
      (Object.values(supportedMimeMap).includes(file.type) ? file.type : "");

    if (resolvedMime) {
      const base64Data = buffer.toString("base64");
      const label = resolvedMime === "application/pdf" ? "PDF" : "IMAGE";
      const { data } = await generateGeminiJson<{
        hook: string;
        body: string;
        cta: string;
        visualNotes: string;
        summary: string;
      }>({
        systemInstruction:
          "You are ThreeSec's multimodal creative extractor. Inspect the uploaded ad screenshot, Reel frame, pitch slide, or PDF brief and extract exact ad copy, spoken hook, CTA, and visual notes.",
        parts: [
          {
            inlineData: {
              mimeType: resolvedMime,
              data: base64Data,
            },
          },
          {
            text: "Extract the marketing creative from this file:\n- hook: the main headline or opening spoken hook\n- body: full script/copy/brief text verbatim (include hook at the top so the full script is ready to analyze)\n- cta: button text or call to action\n- visualNotes: concise description of visuals, framing, colors, on-screen text style, or layout\n- summary: 1 short sentence describing what was detected.",
          },
        ],
        responseSchema: MULTIMODAL_EXTRACT_SCHEMA,
        temperature: 0.2,
        maxOutputTokens: 2048,
      });

      return NextResponse.json({
        fileName,
        fileSize: file.size,
        fileType: label,
        ...data,
        rawText: data.body,
      });
    }

    return NextResponse.json(
      {
        error:
          "Unsupported file format. Upload .txt, .pdf, .docx, .pptx, .png, .jpg, .jpeg, or .webp.",
      },
      { status: 415 }
    );
  } catch (err) {
    if (err instanceof GeminiApiError) {
      return NextResponse.json(
        { error: err.message, retryable: err.retryable },
        { status: err.status >= 400 && err.status < 600 ? err.status : 500 }
      );
    }
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to parse uploaded file.",
        retryable: false,
      },
      { status: 500 }
    );
  }
}
