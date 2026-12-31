"use client";
import { useState } from "react";
import type { Result } from "@/lib/schema";

export type Req = Result["requirements"][number] & { verified: boolean; edited?: boolean };

export default function Requirements({ items, onChange }: { items: Req[]; onChange: (r: Req[]) => void }) {
  const [query, setQuery] = useState(""), [filter, setFilter] = useState("all");
  const update = (i: number, patch: Partial<Req>) => onChange(items.map((r, j) => j === i ? { ...r, ...patch, edited: true } : r));
  const count = items.filter((r) => r.verified).length;
  return (
    <>
      <small>{count} of {items.length} quotes verified. A match shows the words exist, not that the AI read them correctly.</small>
      <input aria-label="Search requirements" placeholder="Search requirements" value={query} onChange={(e) => setQuery(e.target.value)} />
      <select aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option>all</option><option>confirmed</option><option>unclear</option><option>missing</option>
      </select>
      {items.map((r, i) => (filter === "all" || r.status === filter) && r.title.toLowerCase().includes(query.toLowerCase()) && (
        <details key={i} className={r.verified ? "ok" : "medium"}>
          <summary>{r.title || "Untitled"} ({r.status}, {r.verified ? "quote verified" : "needs review"}{r.edited ? ", edited by you" : ""})</summary>
          <input aria-label="Title" value={r.title} onChange={(e) => update(i, { title: e.target.value })} />
          <select aria-label="Status" value={r.status} onChange={(e) => update(i, { status: e.target.value as Req["status"] })}>
            <option>confirmed</option><option>unclear</option><option>missing</option>
          </select>
          <button className="quiet" onClick={() => onChange(items.filter((_, j) => j !== i))}>Delete</button>
          {r.evidence && <blockquote>{r.evidence}</blockquote>}<p>{r.explanation}</p>
        </details>
      ))}
      <button className="quiet" onClick={() => { setQuery(""); setFilter("all"); onChange([...items, { title: "New requirement", status: "unclear", evidence: "", explanation: "Added by you.", verified: false, edited: true }]); }}>Add requirement</button>
    </>
  );
}
