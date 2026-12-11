
import { describe, it } from "mocha";
import assert from "node:assert/strict";
import { hashPassword } from "../../utils/password.js";
import bcrypt from "bcryptjs";

describe("Password Utility", function () {
  it("should return a hashed password", async function () {
    const hashedPassword = await hashPassword("123456");

    assert.equal(typeof hashedPassword, "string");
    assert.notEqual(hashedPassword, "123456");
  });

  it("should generate different hashes for the same password", async function () {
    const hash1 = await hashPassword("123456");
    const hash2 = await hashPassword("123456");

    assert.notEqual(hash1, hash2);
  });

  it("should generate a hash that matches the original password", async function () {
    const hashedPassword = await hashPassword("123456");
    const isValid = await bcrypt.compare("123456", hashedPassword);

    assert.equal(isValid, true);
  });
});
