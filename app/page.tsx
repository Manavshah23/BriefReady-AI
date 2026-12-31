"use client";
import { useEffect, useRef, useState } from "react";
import type { Result } from "@/lib/schema";
import Logo from "@/components/Logo";
import { FilePlus2, LayoutDashboard, ShieldCheck, Network, Crop, MessageCircleQuestion, Radar, FileText, House, Trash2 } from "lucide-react";
import NewAnalysis from "@/components/NewAnalysis";
import Scope from "@/components/Scope";
import { db } from "@/lib/db";
import { shield } from "@/lib/shield.mjs";
import Hero from "@/components/Hero";
import Graph from "@/components/Graph";
import Requirements from "@/components/Requirements";
import Workspace from "@/components/Workspace";

type Checked = Omit<Result, "requirements"> & { requirements: (Result["requirements"][number] & { verified: boolean })[]; history?: string[]; brief?: string };

const PAGES = [["home", "Home", House, "#F4F7FC"], ["new", "New analysis", FilePlus2, "#35D6E8"], ["overview", "Overview", LayoutDashboard, "#786BFF"], ["evidence", "Evidence Lock", ShieldCheck, "#5EE0B5"], ["deps", "Dependencies", Network, "#35D6E8"], ["scope", "Scope boundary", Crop, "#FFBF69"], ["questions", "Questions", MessageCircleQuestion, "#c58bff"], ["risks", "Risk radar", Radar, "#FF7272"], ["brief", "Project brief", FileText, "#6fb1ff"]] as const;

type Project = { key: string; dbId?: string; title: string; text: string; data: Checked | null; busy: boolean; error: string };
const blank = (key: string): Project => ({ key, title: "New analysis", text: "", data: null, busy: false, error: "" });

export default function Home() {
  const [view, setView] = useState("home");
  useEffect(() => {
    const read = () => { const h = location.hash.slice(1); setView(PAGES.some(([id]) => id === h) ? h : "home"); scrollTo(0, 0); };
    read(); addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  const [items, setItems] = useState<Project[]>([blank("first")]);
  const [activeKey, setActive] = useState("first");
  const [saved, setSaved] = useState<{ id: string; title: string }[]>([]);
  const [user, setUser] = useState(""), [loginAsk, setLoginAsk] = useState(0);
  const p = items.find((x) => x.key === activeKey) ?? items[0];
  const { text, data, busy, error } = p;
  const active = useRef(p.key); active.current = p.key;
  const patch = (key: string, change: Partial<Project>) => setItems((all) => all.map((x) => x.key === key ? { ...x, ...change } : x));
  const setText = (t: string) => patch(p.key, { text: t });
  const setData = (d: Checked | null) => patch(p.key, { data: d });

  function reset() { const key = String(Date.now()); setItems([blank(key)]); setActive(key); }
  function create() {
    if (!user) return setLoginAsk((n) => n + 1);
    const key = String(Date.now());
    setItems((all) => [blank(key), ...all]); setActive(key); location.hash = "new";
  }
  function changeUser(id: string) {
    if (user && id !== user) { reset(); setSaved([]); }
    setUser(id);
  }
  function drop(key?: string, dbId?: string) {
    const rest = items.filter((x) => x.key !== key && (!dbId || x.dbId !== dbId));
    const next = rest.length ? rest : [blank(String(Date.now()))];
    setItems(next); setSaved((all) => all.filter((s) => s.id !== dbId));
    if (!next.some((x) => x.key === activeKey)) { setActive(next[0].key); location.hash = "new"; }
  }
  async function remove(title: string, key?: string, dbId?: string) {
    if (!confirm(`Delete "${title}"? This can't be undone.`)) return;
    if (dbId && db) {
      const res = await db.from("projects").delete().eq("id", dbId);
      if (res.error) return alert("Could not delete this analysis. Try again.");
    }
    drop(key, dbId);
  }
  async function openSaved(id: string, title: string) {
    const open = items.find((x) => x.dbId === id);
    if (open) { setActive(open.key); location.hash = "overview"; return; }
    setItems((all) => [{ ...blank(id), dbId: id, title, busy: true }, ...all]); setActive(id); location.hash = "overview";
    const res = await db!.from("analysis_versions").select("request,data").eq("project_id", id).order("created_at", { ascending: false }).limit(1);
    const v = res.data?.[0];
    patch(id, { busy: false, text: v?.request ?? "", data: v?.data ?? null, error: res.error?.message ?? "" });
  }
  async function analyse() {
    const key = p.key, request = shield(p.text).masked;
    patch(key, { busy: true, error: "", data: null, title: p.dbId ? p.title : request.slice(0, 40) });
    try {
      const res = await fetch("/api/analyze", { method: "POST", body: JSON.stringify({ request }) });
      const json = await res.json();
      patch(key, res.ok ? { data: json, busy: false } : { error: json.error, busy: false });
      if (res.ok && active.current === key) location.hash = "overview";
    } catch { patch(key, { error: "Could not reach the server. Try again.", busy: false }); }
  }

  return (
    <div className={`app view-${view}`}>
    <Hero />
    <div className="shell">
    <aside>
      <Logo />
      <button className="newp" onClick={create}>+ New project{user ? "" : " (log in)"}</button>
      <div className="plist">
        {items.map((x) => { const title = saved.find((s) => s.id === x.dbId)?.title ?? x.title; return (
          <div key={x.key} className="prow">
            <button className={x.key === p.key ? "on" : ""} onClick={() => { setActive(x.key); location.hash = x.data ? "overview" : "new"; }}>{x.busy ? <span className="spin" aria-label="Working" /> : "◆ "}{title}</button>
            <button className="del" aria-label={`Delete ${title}`} title="Delete" onClick={() => remove(title, x.key, x.dbId)}><Trash2 size={15} /></button>
          </div>); })}
        {saved.filter((s) => !items.some((x) => x.dbId === s.id)).map((s) => (
          <div key={s.id} className="prow">
            <button onClick={() => openSaved(s.id, s.title)}>◇ {s.title}</button>
            <button className="del" aria-label={`Delete ${s.title}`} title="Delete" onClick={() => remove(s.title, undefined, s.id)}><Trash2 size={15} /></button>
          </div>))}
      </div>
      {PAGES.map(([id, label, Icon, colour]) => <a key={id} href={`#${id}`} aria-current={view === id ? "page" : undefined}><i style={{ color: colour }}><Icon size={18} /></i>{label}</a>)}
    </aside>
    <main>
      <div data-page="new"><NewAnalysis key={p.key} text={text} setText={setText} busy={busy} error={error} analyse={analyse} />
      </div>
      {!data && view !== "new" && <p className="empty">Nothing here yet. <a href="#new">Analyse a client request first.</a></p>}
      <Workspace data={data} request={shield(text).masked} dbId={p.dbId} title={p.title} loginAsk={loginAsk} onUser={changeUser} onList={setSaved}
        onBrief={(brief) => data && setData({ ...data, brief })} onSaved={(dbId) => patch(p.key, { dbId })} onDeleted={() => drop(p.key, p.dbId)} />
      {data && <>
        <div data-page="overview"><h2>Overview</h2><p>{data.projectSummary}</p>
        <div className="stats">
          {([["Requirements", data.requirements.length, "#35D6E8"], ["Confirmed", data.requirements.filter((r) => r.status === "confirmed").length, "#5EE0B5"], ["Unclear", data.requirements.filter((r) => r.status === "unclear").length, "#FFBF69"], ["Missing", data.requirements.filter((r) => r.status === "missing").length, "#786BFF"], ["High risks", data.risks.filter((r) => r.priority === "high").length, "#FF7272"]] as const).map(([label, n, colour]) => <div key={label} style={{ borderTopColor: colour }}><b style={{ color: colour }}>{n}</b>{label}</div>)}
        </div>
        </div><div data-page="evidence"><h2>Evidence Lock</h2>
        <Requirements items={data.requirements} onChange={(requirements) => setData({ ...data, requirements })} />
        </div><div data-page="deps"><h2>Dependencies</h2>
        {view === "deps" && <Graph key={p.key} links={data.dependencies ?? []} />}
        </div><div data-page="scope"><h2>Scope boundary</h2>
        <Scope items={data.boundaries ?? []} history={data.history ?? []} onChange={(boundaries, history) => setData({ ...data, boundaries, history })} />
        </div><div data-page="questions"><h2>Questions for the client</h2>
        {data.questions.map((q, i) => <p key={i} className={q.priority}><b>{q.question}</b><br />{q.reason} ({q.priority} priority)</p>)}
        </div><div data-page="risks"><h2>Scope risks</h2>
        {(["high", "medium", "low"] as const).map((level) => {
          const n = data.risks.filter((r) => r.priority === level).length;
          return <div key={level} className="bar">{level}: {n}<span className={level} style={{ width: `${(n / (data.risks.length || 1)) * 60}%` }} /></div>;
        })}
        {data.risks.map((r, i) => <p key={i} className={r.priority}><b>{r.title}</b><br />{r.recommendation} ({r.priority} priority)</p>)}
      </div></>}
    </main>
    </div>
    </div>
  );
}
