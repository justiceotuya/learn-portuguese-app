import crypto from "crypto";

export function computeFileHash(buffer: Buffer): string {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

export function hashText(text: string): string {
  return crypto.createHash("sha256").update(text, "utf-8").digest("hex");
}
