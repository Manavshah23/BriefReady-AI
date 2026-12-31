"use client";
import { useState } from "react";
import { ClipboardPaste, ScanSearch, ShieldCheck, FileText } from "lucide-react";

const STEPS = [
  { Icon: ClipboardPaste, title: "Paste the request", text: "Drop in an email, chat or meeting note, however messy.", demo: ["“Build an e-commerce website for our clothing brand. Customers should be able to purchase online. We want it launched as soon as possible.”"] },
  { Icon: ScanSearch, title: "AI proposes", text: "Gemini picks out requirements, risks and missing decisions.", demo: ["Requirement: online purchasing", "Missing: payment method", "Unclear: launch date"] },
  { Icon: ShieldCheck, title: "Code checks the proof", text: "A confirmed requirement needs a quote that really is in your text.", demo: ["✓ “Customers should be able to purchase online.” found", "✗ “Customers pay by UPI” not found, so it needs review"] },
  { Icon: FileText, title: "You decide", text: "Review, edit and export a brief you can send to your client.", demo: ["Ask: which payment methods should customers use?", "Ask: what is the exact launch date?", "Export as PDF or Markdown"] },
];

export default function HowItWorks() {
  const [active, setActive] = useState(0);
  return (
    <>
      <section id="how" className="how">
        <h2>From vague message to clear brief</h2>
        <p>Choose a step to see what happens to an example request.</p>
        <div className="flow">
          <ol>
            {STEPS.map(({ Icon, title, text }, i) => (
              <li key={title}><button className={i === active ? "step on" : "step"} aria-pressed={i === active} onClick={() => setActive(i)}>
                <i><Icon size={22} /></i><span><b>{i + 1}. {title}</b>{text}</span>
              </button></li>
            ))}
          </ol>
          <div className="screen" aria-live="polite">
            <small>Example</small>
            {STEPS[active].demo.map((line) => <p key={active + line}>{line}</p>)}
          </div>
        </div>
      </section>
      <section className="finale">
        <h2>Settle the scope before you write code.</h2>
        <a className="pill" href="#new">Analyse a project</a>
      </section>
    </>
  );
}
