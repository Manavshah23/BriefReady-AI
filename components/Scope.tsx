"use client";
import { useState } from "react";
import type { Result } from "@/lib/schema";

type Item = Result["boundaries"][number];
const COLUMNS = [["stated", "Agreed / stated", "#5EE0B5"], ["open", "Open / not yet specified", "#FFBF69"], ["explicitly out of scope", "Explicitly out of scope", "#FF7272"]] as const;

export default function Scope({ items, history, onChange }: { items: Item[]; history: string[]; onChange: (items: Item[], history: string[]) => void }) {
  const [feature, setFeature] = useState("");
  const log = (next: Item[], entry: string) => onChange(next, [`${new Date().toLocaleTimeString()}: ${entry}`, ...history]);
  return (
    <>
      <p>Move a card when you and the client agree. A feature nobody mentioned is not automatically out of scope.</p>
      <input aria-label="New feature" placeholder="Add a feature" value={feature} onChange={(e) => setFeature(e.target.value)} />
      <button disabled={!feature.trim()} onClick={() => { log([...items, { feature: feature.trim(), category: "open" }], `Added ${feature.trim()}`); setFeature(""); }}>Add</button>
      <div className="board">
        {COLUMNS.map(([key, title, colour]) => (
          <div key={key} className="col" style={{ borderTopColor: colour }}>
            <h4 style={{ color: colour }}>{title} ({items.filter((x) => x.category === key).length})</h4>
            {items.map((x, i) => x.category === key && (
              <div key={i} className="tile">{x.feature}
                <select aria-label={`Move ${x.feature}`} value={x.category} onChange={(e) => {
                  const category = e.target.value as Item["category"];
                  log(items.map((y, j) => j === i ? { ...y, category } : y), `Moved ${x.feature} to ${category}`);
                }}>{COLUMNS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}</select>
              </div>
            ))}
          </div>
        ))}
      </div>
      {history.length > 0 && <details><summary>Change history ({history.length})</summary>{history.map((h, i) => <p key={i}>{h}</p>)}</details>}
    </>
  );
}
