// Runs in the browser: private details are replaced before text is sent or saved.
const RULES = [
  ["password or key", /\b((?:password|passcode|pwd|otp|pin|cvv|api[ _-]?key|secret|token)\s*(?:is\s+|[:=]\s*))(?=\S*[\d@#$!%^&*_])\S+?(?=[.,;]?(?:\s|$))/gi],
  ["password or key", /\b(?:sk-[\w-]{16,}|AIza[\w-]{30,}|gh[pousr]_\w{30,}|AKIA[A-Z0-9]{16}|sb_secret_[\w-]+)/g],
  ["email", /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g],
  ["UPI ID", /\b[\w.-]{2,}@(?:ok\w+|ybl|upi|paytm|ibl|axl)\b/gi],
  ["card number", /\b(?:\d[ -]?){12,18}\d\b/g],
  ["Aadhaar", /\b\d{4}[ -]?\d{4}[ -]?\d{4}\b/g],
  ["PAN", /\b[A-Z]{5}\d{4}[A-Z]\b/g],
  ["bank account", /\b((?:account|a\/c|acct)(?:\s*(?:number|no\.?))?\s*(?:is\s+|[:=#-]\s*)?)\d{9,18}\b/gi],
  ["phone", /(?<![\w+])(?:\+\d{1,3}[ -]?)?[6-9]\d{4}[ -]?\d{5}(?!\d)/g],
];

export function shield(text) {
  const found = {};
  let masked = text;
  for (const [kind, pattern] of RULES) {
    masked = masked.replace(pattern, (match, label) => {
      found[kind] = (found[kind] || 0) + 1;
      return (typeof label === "string" ? label : "") + `[${kind} hidden]`;
    });
  }
  return { masked, found, total: Object.values(found).reduce((a, b) => a + b, 0) };
}
