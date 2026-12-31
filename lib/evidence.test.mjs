import test from "node:test";
import assert from "node:assert";
import { checkEvidence } from "./evidence.mjs";

const run = (evidence) => checkEvidence("Customers should  be able to purchase online.", [{ status: "confirmed", evidence }])[0];
test("real quote stays confirmed", () => assert.equal(run("Customers should be able to purchase online.").status, "confirmed"));
test("invented quote is downgraded", () => assert.equal(run("Customers pay by UPI").status, "unclear"));
test("empty quote is not verified", () => assert.equal(run("").verified, false));
