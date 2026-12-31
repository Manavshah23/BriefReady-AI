import HowItWorks from "./HowItWorks";
import Logo from "./Logo";

export default function Hero() {
  return (
    <header className="hero">
      <nav><Logo /><a className="pill ghost" href="#new">Go to dashboard</a></nav>
      <div className="split">
        <div>
          <h1>Great projects begin with <span>clear requirements.</span></h1>
          <p>Transform vague client requests into structured, evidence-backed project briefs. Identify missing information, uncover hidden dependencies, and remove ambiguity before development begins.</p>
          <a className="pill" href="#new">Analyse a project</a><button className="pill ghost" onClick={() => document.getElementById("how")?.scrollIntoView()}>Explore the platform</button>
        </div>
        <div className="stage" aria-hidden="true">
          <div className="card ask"><b>Client request</b><br />“Build a modern website for our business…”</div>
          <div className="card out"><b>Structured project brief</b>
            <ul><li>Confirmed requirements</li><li>Clarification questions</li><li>Scope risks</li><li>Dependencies</li></ul>
          </div>
        </div>
      </div>
      <div className="perks" id="features">
        <div><b>Evidence Lock</b>Quotes checked by code</div>
        <div><b>Dependency map</b>See how features connect</div>
        <div><b>Risk radar</b>Spot open decisions early</div>
        <div><b>Editable brief</b>Export to PDF or Markdown</div>
      </div>
      <HowItWorks />
    </header>
  );
}
