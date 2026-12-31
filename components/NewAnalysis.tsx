"use client";
import { useState } from "react";
import { Sparkles, Paperclip } from "lucide-react";
import Shield from "./Shield";
import { readFile } from "@/lib/readFile";

const EXAMPLES = [
  ["With private details", "Build a booking website for our salon. Customers should be able to book online. Contact Priya at priya@example.com or +91 98765 43210. Admin password: Salon@2026."],
  ["Clothing store", "Build an e-commerce website for our clothing brand. Customers should be able to browse products, purchase online, track orders, and contact customer support. We want it launched as soon as possible."],
  ["Restaurant", "Build a modern website for my restaurant as soon as possible. It should look attractive and let customers interact with us."],
  ["College event", "We need an app for our college fest where students can see the schedule and register for events before next month."],
];
type Props = { text: string; setText: (t: string) => void; busy: boolean; error: string; analyse: () => void };

export default function NewAnalysis({ text, setText, busy, error, analyse }: Props) {
  const [info, setInfo] = useState("");
  async function attach(files: File[]) {
    setInfo("Reading…");
    try {
      let all = text;
      for (const file of files) {
        const content = (await readFile(file)).trim();
        if (!content) throw new Error(`No text found in ${file.name}. Scanned pages can't be read.`);
        all = [all, content].filter(Boolean).join("\n\n");
      }
      setText(all.slice(0, 8000));
      setInfo(all.length > 8000 ? "Attached, but cut to the first 8000 characters." : `Attached: ${files.map((f) => f.name).join(", ")}`);
    } catch (e) { setInfo(e instanceof Error ? e.message : "Could not read that file."); }
  }
  return (
    <div className="studio">
      <h2>Drop in the messy message.<span>Get back a clear plan.</span></h2>
      <p>Paste an email, chat or meeting note. BriefReady finds what was asked, what is missing and what to ask next.</p>
      <div className={busy ? "editor busy" : "editor"}>
        <textarea aria-label="Client request" rows={8} maxLength={8000} placeholder="“Hey, we need a website, something modern…”" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="foot">
          <label className="attach"><Paperclip size={17} />Attach files
            <input type="file" multiple accept=".pdf,.docx,.txt,.md,.csv,.eml" onChange={(e) => { attach(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
          </label>
          <small>{text.length}/8000</small>
          <button className="quiet" onClick={() => setText("")}>Clear</button>
          <button className="go" onClick={analyse} disabled={busy || text.trim().length < 20}><Sparkles size={17} />{busy ? "Scanning your request…" : "Analyse request"}</button>
        </div>
      </div>
      <Shield text={text} />
      {info && <p role="status">{info}</p>}
      {error && <p role="alert" className="high">{error}</p>}
      <div className="chips">Try an example {EXAMPLES.map(([name, value]) => <button key={name} className="chip" onClick={() => setText(value)}>{name}</button>)}</div>
    </div>
  );
}
