import {
  CvParseError,
  detectValidCvKind,
  extractCvTextInMemory,
  MAX_CV_BYTES,
} from "@/lib/cv-parser";

describe("cv-parser validation and in-memory extraction", () => {
  test("rejects spoofed extension and non-PDF/DOCX files via magic bytes", () => {
    const fakePdf = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00]); // JPEG bytes
    expect(() => detectValidCvKind("cv.pdf", fakePdf)).toThrow(CvParseError);

    const exeAsDocx = new Uint8Array([0x4d, 0x5a, 0x90, 0x00]); // MZ header
    expect(() => detectValidCvKind("resume.docx", exeAsDocx)).toThrow(CvParseError);

    expect(() => detectValidCvKind("cv.txt", new Uint8Array([0x61, 0x62]))).toThrow(
      CvParseError
    );

    const realPdfHeader = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]);
    expect(detectValidCvKind("resume.PDF", realPdfHeader)).toBe("pdf");

    const realDocxHeader = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14]);
    expect(detectValidCvKind("resume.docx", realDocxHeader)).toBe("docx");
  });

  test("rejects files over 4 MB with HTTP 413 FILE_TOO_LARGE", async () => {
    const oversized = new Uint8Array(MAX_CV_BYTES + 1);
    oversized.set([0x25, 0x50, 0x44, 0x46]);
    await expect(extractCvTextInMemory("big.pdf", oversized)).rejects.toMatchObject({
      code: "FILE_TOO_LARGE",
      status: 413,
    });
  });

  test("returns SCANNED_PDF when extracted text is shorter than 50 chars", async () => {
    const pdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]);
    await expect(
      extractCvTextInMemory("scan.pdf", pdfBytes, {
        extractPdf: async () => "   Foto CV   ",
      })
    ).rejects.toMatchObject({
      code: "SCANNED_PDF",
      status: 422,
    });
  });

  test("extracts normalized text from valid PDF and DOCX buffers", async () => {
    const pdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]);
    const pdfRes = await extractCvTextInMemory("cv.pdf", pdfBytes, {
      extractPdf: async () =>
        "Software Engineer berpengalaman dengan TypeScript, React.js, PostgreSQL, dan Docker selama 2 tahun.",
    });
    expect(pdfRes.kind).toBe("pdf");
    expect(pdfRes.charCount).toBeGreaterThan(50);

    const docxBytes = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14]);
    const docxRes = await extractCvTextInMemory("cv.docx", docxBytes, {
      extractDocx: async () =>
        "Data Analyst fresh graduate dengan pengalaman proyek SQL, Python, Microsoft Excel, dan Tableau.",
    });
    expect(docxRes.kind).toBe("docx");
    expect(docxRes.charCount).toBeGreaterThan(50);
  });

  test("maps parser exceptions to PARSE_FAILED 400", async () => {
    const pdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31]);
    await expect(
      extractCvTextInMemory("corrupt.pdf", pdfBytes, {
        extractPdf: async () => {
          throw new Error("corrupt pdf stream");
        },
      })
    ).rejects.toMatchObject({
      code: "PARSE_FAILED",
      status: 400,
    });
  });
});
