import {
  Code2,
  File,
  FileArchive,
  FileAudio,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Presentation,
} from "lucide-react";
import type { ComponentType } from "react";

type FileKind =
  | "spreadsheet"
  | "slides"
  | "archive"
  | "image"
  | "video"
  | "audio"
  | "code"
  | "text"
  | "other";

const BY_EXTENSION: Record<string, FileKind> = {
  csv: "spreadsheet",
  tsv: "spreadsheet",
  xls: "spreadsheet",
  xlsx: "spreadsheet",
  ods: "spreadsheet",
  ppt: "slides",
  pptx: "slides",
  key: "slides",
  odp: "slides",
  zip: "archive",
  tar: "archive",
  gz: "archive",
  tgz: "archive",
  "7z": "archive",
  rar: "archive",
  html: "code",
  css: "code",
  js: "code",
  ts: "code",
  tsx: "code",
  jsx: "code",
  json: "code",
  py: "code",
  sh: "code",
  yaml: "code",
  yml: "code",
  doc: "text",
  docx: "text",
  odt: "text",
  rtf: "text",
  pdf: "text",
  md: "text",
  txt: "text",
};

function kindOf(name: string, mimeType: string): FileKind {
  const extension = fileExtension(name).toLowerCase();
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType.startsWith("audio/")) return "audio";
  return BY_EXTENSION[extension] ?? (mimeType.startsWith("text/") ? "text" : "other");
}

/** The text after the last dot, or "" for a name with none (or only a leading dot). */
export function fileExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 && dot < name.length - 1 ? name.slice(dot + 1) : "";
}

const ICONS: Record<FileKind, ComponentType<{ size?: number; strokeWidth?: number }>> = {
  spreadsheet: FileSpreadsheet,
  slides: Presentation,
  archive: FileArchive,
  image: FileImage,
  video: FileVideo,
  audio: FileAudio,
  code: Code2,
  text: FileText,
  other: File,
};

/** A neutral icon for what the file is, and a short label like "PDF" to show beside its size. */
export function fileTypeDisplay(name: string, mimeType: string) {
  const extension = fileExtension(name);
  return {
    Icon: ICONS[kindOf(name, mimeType)],
    label: extension && extension.length <= 5 ? extension.toUpperCase() : "",
  };
}
