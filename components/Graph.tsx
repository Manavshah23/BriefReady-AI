"use client";
import { useState } from "react";
import { ReactFlow, Controls, Background, MarkerType } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { Result } from "@/lib/schema";

export default function Graph({ links }: { links: Result["dependencies"] }) {
  const [picked, setPicked] = useState("");
  const names = [...new Set(links.flatMap((l) => [l.source, l.target]))];
  const radius = Math.max(180, names.length * 35);
  const nodes = names.map((n, i) => {
    const a = (2 * Math.PI * i) / names.length;
    return { id: n, data: { label: n }, position: { x: radius * Math.cos(a), y: radius * Math.sin(a) } };
  });
  const edges = links.map((l, i) => ({
    id: String(i), source: l.source, target: l.target, label: l.type,
    animated: l.type === "may affect", style: { strokeDasharray: l.type === "supports" ? "6" : undefined },
    markerEnd: { type: MarkerType.ArrowClosed },
  }));
  if (!links.length) return <p>No dependencies suggested.</p>;
  return (
    <>
      <small>Suggestions only. Solid: requires. Dashed: supports. Moving: may affect. Tap a box for details.</small>
      <div style={{ height: 420 }}>
        <ReactFlow nodes={nodes} edges={edges} fitView onNodeClick={(_, n) => setPicked(n.id)}>
          <Background /><Controls />
        </ReactFlow>
      </div>
      {links.filter((l) => l.source === picked || l.target === picked).map((l, i) => <p key={i} className="low"><b>{l.source} {l.type} {l.target}</b><br />{l.explanation}</p>)}
    </>
  );
}
