import { z } from "zod";

export const Analysis = z.object({
  projectSummary: z.string(),
  objectives: z.array(z.string()),
  dependencies: z.array(z.object({ source: z.string(), target: z.string(), type: z.enum(["requires", "supports", "may affect"]), explanation: z.string() })),
  boundaries: z.array(z.object({ feature: z.string(), category: z.enum(["stated", "open", "explicitly out of scope"]) })),
  nextSteps: z.array(z.string()),
  requirements: z.array(z.object({
    title: z.string(),
    status: z.enum(["confirmed", "unclear", "missing"]),
    evidence: z.string().describe("Exact quote copied from the request, or empty string"),
    explanation: z.string(),
  })),
  questions: z.array(z.object({ question: z.string(), reason: z.string(), priority: z.enum(["high", "medium", "low"]) })),
  risks: z.array(z.object({ title: z.string(), priority: z.enum(["high", "medium", "low"]), recommendation: z.string() })),
});
export type Result = z.infer<typeof Analysis>;
