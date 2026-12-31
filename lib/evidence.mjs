// Code, not the AI, decides whether a quote really exists in the request.
const clean = (s) => s.normalize("NFKC").replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();

export function checkEvidence(request, requirements) {
  const source = clean(request);
  return requirements.map((r) => {
    const quote = clean(r.evidence);
    const verified = quote.length >= 8 && source.includes(quote);
    const status = r.status === "confirmed" && !verified ? "unclear" : r.status;
    return { ...r, status, verified, needsReview: !verified };
  });
}
