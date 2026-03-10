import { describe, it, expect } from "vitest";
import {
  serializeForCache,
  deserializeFromCache,
} from "../cache-serialize";

describe("cache serialization", () => {
  it("serializes and deserializes dates", () => {
    const obj = { date: new Date("2024-01-15T10:00:00.000Z") };
    const serialized = serializeForCache(obj);
    expect(serialized).toEqual({ date: "2024-01-15T10:00:00.000Z" });
    const restored = deserializeFromCache(serialized);
    expect(restored).toEqual({ date: new Date("2024-01-15T10:00:00.000Z") });
  });

  it("handles nested objects", () => {
    const obj = {
      a: 1,
      b: { c: new Date("2024-01-01") },
    };
    const restored = deserializeFromCache(serializeForCache(obj));
    expect(restored.a).toBe(1);
    expect((restored as { b: { c: Date } }).b.c).toEqual(
      new Date("2024-01-01")
    );
  });

  it("passes through primitives", () => {
    expect(serializeForCache("x")).toBe("x");
    expect(serializeForCache(42)).toBe(42);
    expect(serializeForCache(null)).toBe(null);
  });
});
