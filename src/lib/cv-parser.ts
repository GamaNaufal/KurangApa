import mammoth from "mammoth";
import { extractText } from "unpdf";
import { MAX_CV_BYTES } from "@/lib/cv-parser-constants";

export { MAX_CV_BYTES };
export const MIN_EXTRACTED_CHARS = 50;

export type CvParseErrorCode =
  | "UNSUPPORTED_TYPE"
  | "FILE_TOO_LARGE"
  | "SCANNED_PDF"
  | "PARSE_FAILED";

export class CvParseError extends Error {
  readonly code: CvParseErrorCode;
  readonly status: number;

  constructor(code: CvParseErrorCode, message: string, status: number) {
    super(message);
    this.name = "CvParseError";
    this.code = code;
    this.status = status;
  }
}

export type SupportedCvKind = "pdf" | "docx";

const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46]; // %PDF
const ZIP_MAGIC = [0x50, 0x4b, 0x03, 0x04]; // PK\x03\x04

function startsWithBytes(data: Uint8Array, signature: number[]): boolean {
  if (data.byteLength < signature.length) return false;
  return signature.every((byte, idx) => data[idx] === byte);
}

export function detectValidCvKind(
  fileName: string,
  bytes: Uint8Array
): SupportedCvKind {
  const lower = fileName.trim().toLowerCase();
  const isPdfExt = lower.endsWith(".pdf");
  const isDocxExt = lower.endsWith(".docx");

  if (!isPdfExt && !isDocxExt) {
    throw new CvParseError(
      "UNSUPPORTED_TYPE",
      "Format file tidak didukung. Unggah CV berformat PDF atau DOCX.",
      400
    );
  }

  if (isPdfExt) {
    if (!startsWithBytes(bytes, PDF_MAGIC)) {
      throw new CvParseError(
        "UNSUPPORTED_TYPE",
        "Isi file tidak sesuai format PDF yang valid. Pastikan file bukan gambar atau file lain yang diganti ekstensi.",
        400
      );
    }
    return "pdf";
  }

  if (!startsWithBytes(bytes, ZIP_MAGIC)) {
    throw new CvParseError(
      "UNSUPPORTED_TYPE",
      "Isi file tidak sesuai format DOCX yang valid. Simpan ulang dokumen sebagai .docx lalu unggah kembali.",
      400
    );
  }
  return "docx";
}

export interface ExtractTextDeps {
  extractPdf?: (bytes: Uint8Array) => Promise<string>;
  extractDocx?: (buffer: Buffer) => Promise<string>;
}

async function defaultExtractPdf(bytes: Uint8Array): Promise<string> {
  const result = await extractText(new Uint8Array(bytes), { mergePages: true });
  return result.text;
}

async function defaultExtractDocx(buffer: Buffer): Promise<string> {
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

export async function extractCvTextInMemory(
  fileName: string,
  bytes: Uint8Array,
  deps: ExtractTextDeps = {}
): Promise<{ text: string; kind: SupportedCvKind; charCount: number }> {
  if (bytes.byteLength === 0) {
    throw new CvParseError(
      "PARSE_FAILED",
      "File CV kosong. Pilih file PDF atau DOCX yang berisi teks.",
      400
    );
  }
  if (bytes.byteLength > MAX_CV_BYTES) {
    throw new CvParseError(
      "FILE_TOO_LARGE",
      "Ukuran file melebihi batas maksimal 4 MB. Kompres CV terlebih dahulu atau masukkan skill secara manual.",
      413
    );
  }

  const kind = detectValidCvKind(fileName, bytes);
  let rawText = "";

  try {
    if (kind === "pdf") {
      rawText = await (deps.extractPdf ?? defaultExtractPdf)(bytes);
    } else {
      rawText = await (deps.extractDocx ?? defaultExtractDocx)(
        Buffer.from(bytes)
      );
    }
  } catch {
    throw new CvParseError(
      "PARSE_FAILED",
      "Gagal membaca isi dokumen CV. Pastikan file tidak rusak dan tidak dikunci kata sandi.",
      400
    );
  }

  const normalized = rawText.replace(/\s+/g, " ").trim();
  if (normalized.length < MIN_EXTRACTED_CHARS) {
    throw new CvParseError(
      "SCANNED_PDF",
      kind === "pdf"
        ? "Teks CV terlalu sedikit atau berupa gambar hasil scan. Gunakan PDF berbasis teks atau masukkan skill secara manual."
        : "Teks pada file DOCX terlalu sedikit untuk dianalisis. Masukkan daftar skill secara manual.",
      422
    );
  }

  return {
    text: normalized,
    kind,
    charCount: normalized.length,
  };
}
