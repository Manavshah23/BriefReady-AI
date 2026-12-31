import Logo from "./Logo";

export default function BriefView({ text }: { text: string }) {
  const [intro, ...parts] = text.split(/^## /m);
  return (
    <article className="doc print">
      <header><Logo /><h3>Project brief</h3><p>{intro.replace(/^# .*$/m, "").trim()}</p></header>
      <div className="grid">
        {parts.map((part, i) => {
          const [title, ...lines] = part.trim().split("\n");
          return <section key={i}><h4>{title}</h4><ul>{lines.filter(Boolean).map((l, j) => <li key={j}>{l.replace(/^- /, "")}</li>)}</ul></section>;
        })}
      </div>
    </article>
  );
}
