import User from "../models/User.js";
import { describe, it, afterEach } from "mocha";
import assert from "node:assert/strict";
import sinon from "sinon";

describe("User Model", function () {
  afterEach(function () {
    sinon.restore();
  });
  it("should validate a user with valid data", async function () {
    const user = new User({
      name: "Hamza",
      email: "hamza@gmail.com",
      password: "123456",
      role: "client",
    });
    await assert.doesNotReject(async () => {
      await user.validate();
    });
  });
  it("should reject a user without name", async function () {
    const user = new User({
      email: "test@gmail.com",
      password: "123456",
      role: "client",
    });
    await assert.rejects(async () => {
      await user.validate();
    });
  });
  it("should reject a user without email", async function () {
    const user = new User({
      name: "test1",
      password: "123456",
      role: "client",
    });
    await assert.rejects(async () => {
      await user.validate();
    });
  });
  it("should reject an invalid role", async function () {
    const user = new User({
      name: "test2",
      email: "test2@gmail.com",
      password: "123456",
      role: "admin",
    });
    await assert.rejects(async () => {
      await user.validate();
    });
  });
  it("should apply default values", async function () {
    const user = new User({
      name: "test3",
      email: "test3@gmail.com",
      password: "123456",
      role: "client",
    });
    assert.equal(user.availability, false);
    assert.equal(user.activeIntervention, null);
  });
});
