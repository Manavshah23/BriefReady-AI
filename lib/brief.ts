import type { Result } from "./schema";

const section = (title: string, items: string[]) => `## ${title}\n${items.map((i) => `- ${i}`).join("\n") || "- None identified"}\n`;

export function toMarkdown(d: Result) {
  const reqs = (s: string) => d.requirements.filter((r) => r.status === s).map((r) => r.title);
  return [
    "# Project brief\n", d.projectSummary + "\n",
    section("Objectives", d.objectives),
    section("Confirmed requirements", reqs("confirmed")),
    section("Unclear requirements", reqs("unclear")),
    section("Missing information", reqs("missing")),
    section("Dependencies (suggested)", d.dependencies.map((x) => `${x.source} ${x.type} ${x.target}`)),
    section("Scope risks", d.risks.map((r) => `${r.title} (${r.priority}): ${r.recommendation}`)),
    section("Questions", d.questions.map((q) => q.question)),
    section("Scope boundary", d.boundaries.map((b) => `${b.feature}: ${b.category}`)),
    section("Next steps", d.nextSteps),
  ].join("\n");
}
