import {
  File,
  FileArchive,
  FileImage,
  FileSpreadsheet,
  FileText,
  Presentation,
} from "lucide-react";
import { expect, it } from "vitest";
import { fileExtension, fileTypeDisplay } from "./file-type";

it("picks an icon from the extension, or from the mime type for media", () => {
  expect(fileTypeDisplay("Q3.xlsx", "application/octet-stream").Icon).toBe(FileSpreadsheet);
  expect(fileTypeDisplay("deck.PPTX", "application/octet-stream").Icon).toBe(Presentation);
  expect(fileTypeDisplay("bundle.zip", "application/zip").Icon).toBe(FileArchive);
  expect(fileTypeDisplay("plan.pdf", "application/pdf").Icon).toBe(FileText);
  expect(fileTypeDisplay("photo", "image/png").Icon).toBe(FileImage);
  expect(fileTypeDisplay("blob.bin", "application/octet-stream").Icon).toBe(File);
});

it("labels the file by its upper-cased extension and leaves long or missing ones blank", () => {
  expect(fileTypeDisplay("report.pdf", "application/pdf").label).toBe("PDF");
  expect(fileTypeDisplay("README", "text/plain").label).toBe("");
  expect(fileTypeDisplay("a.verylongext", "text/plain").label).toBe("");
  expect(fileExtension(".env")).toBe("");
  expect(fileExtension("archive.tar.gz")).toBe("gz");
});
