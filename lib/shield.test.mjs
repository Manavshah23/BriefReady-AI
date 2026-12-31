import test from "node:test";
import assert from "node:assert";
import { shield } from "./shield.mjs";

test("hides private details", () => {
  const secrets = ["ravi@example.com", "+91 98765 43210", "1234 5678 9012", "ABCDE1234F", "Shop@2026", "4111 1111 1111 1111"];
  const r = shield(`Mail ${secrets[0]}, call ${secrets[1]}. Aadhaar ${secrets[2]}, PAN ${secrets[3]}. Password: ${secrets[4]}. Card ${secrets[5]}.`);
  for (const s of secrets) assert.ok(!r.masked.includes(s), s);
  assert.equal(r.total, 6);
});
test("keeps ordinary requirements", () => {
  const text = "Budget is 500000 rupees. A password is required. Launch in 2027 with 100 products.";
  assert.equal(shield(text).masked, text);
});
