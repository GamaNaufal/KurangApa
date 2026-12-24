import { NextResponse } from "next/server";
import { CvParseError, extractCvTextInMemory, MAX_CV_BYTES } from "@/lib/cv-parser";
import { getMarketRepository } from "@/lib/repositories";
import { extractSkillsFromText } from "@/lib/skill-extractor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const contentLengthHeader = request.headers.get("content-length");
    if (contentLengthHeader) {
      const contentLength = Number(contentLengthHeader);
      // Allow a small margin for multipart form boundaries.
      if (Number.isFinite(contentLength) && contentLength > MAX_CV_BYTES + 256 * 1024) {
        return NextResponse.json(
          {
            error: "Ukuran file melebihi batas maksimal 4 MB. Kompres CV terlebih dahulu atau masukkan skill secara manual.",
            code: "FILE_TOO_LARGE",
          },
          { status: 413 }
        );
      }
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          error: "Tidak ada file CV yang dikirim. Pilih file PDF atau DOCX terlebih dahulu.",
          code: "UNSUPPORTED_TYPE",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_CV_BYTES) {
      return NextResponse.json(
        {
          error: "Ukuran file melebihi batas maksimal 4 MB. Kompres CV terlebih dahulu atau masukkan skill secara manual.",
          code: "FILE_TOO_LARGE",
        },
        { status: 413 }
      );
    }

    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const { text, charCount } = await extractCvTextInMemory(file.name, bytes);

    const skills = await getMarketRepository().getSkills();
    const extracted = extractSkillsFromText(text, skills);

    const warnings: string[] = [];
    if (extracted.skillIds.length === 0) {
      warnings.push(
        "Tidak ada kata kunci skill teknis yang cocok dari kamus KurangApa. Kamu tetap bisa menambahkan skill secara manual."
      );
    }

    return NextResponse.json({
      skills: extracted.skillIds,
      matchedTerms: extracted.matchedTerms,
      extractedCharCount: charCount,
      fileName: file.name,
      warnings,
    });
  } catch (err) {
    if (err instanceof CvParseError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.status }
      );
    }
    return NextResponse.json(
      {
        error: "Terjadi gangguan saat memproses CV. Coba unggah ulang atau masukkan skill secara manual.",
        code: "PARSE_FAILED",
      },
      { status: 500 }
    );
  }
}
