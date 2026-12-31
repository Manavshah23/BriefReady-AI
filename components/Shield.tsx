import { ShieldCheck } from "lucide-react";
import { shield } from "@/lib/shield.mjs";

export default function Shield({ text }: { text: string }) {
  const { masked, found, total } = shield(text);
  return (
    <div className={total ? "shield active" : "shield"}>
      <p role="status"><ShieldCheck size={22} /><b>Privacy Shield</b> {total ? `${total} private detail${total > 1 ? "s" : ""} hidden` : "On. No private details found."}</p>
      {total > 0 && <>
        <div>{Object.entries(found).map(([kind, n]) => <span key={kind}>{String(n)} × {kind}</span>)}</div>
        <details><summary>See what Gemini receives</summary><pre>{masked}</pre></details>
      </>}
    </div>
  );
}
