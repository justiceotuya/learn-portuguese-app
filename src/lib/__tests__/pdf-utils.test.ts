import { describe, it, expect } from "vitest";
import { computeFileHash } from "../pdf-utils";

describe("computeFileHash", () => {
  it("returns consistent hash for same content", () => {
    const buf = Buffer.from("hello");
    expect(computeFileHash(buf)).toBe(computeFileHash(buf));
  });

  it("returns different hashes for different content", () => {
    expect(computeFileHash(Buffer.from("a"))).not.toBe(
      computeFileHash(Buffer.from("b"))
    );
  });

  it("returns a 64-char hex string", () => {
    const hash = computeFileHash(Buffer.from("test"));
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
  });
});
