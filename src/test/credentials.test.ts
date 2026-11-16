import { describe, expect, it } from "vitest";
import { loginEmail, loginPassword } from "@/components/serconfer/credentials";

describe("serconfer login mapping", () => {
  it("username is case-insensitive", () => {
    expect(loginEmail(" Ana ")).toBe(loginEmail("ana"));
  });
  it("short password '123' becomes a valid 6+ char password", () => {
    expect(loginPassword("123").length).toBeGreaterThanOrEqual(6);
    expect(loginPassword("123")).not.toBe(loginPassword("adm"));
  });
});
