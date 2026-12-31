"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Logo from "./Logo";
import { LogIn, UserPlus, Globe } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { db } from "@/lib/db";
import BriefView from "./BriefView";
import { toMarkdown } from "@/lib/brief";
import type { Result } from "@/lib/schema";

type Data = Result & { brief?: string };
type Saved = { id: string; title: string };
type Version = { id: string; request: string; data: Data; created_at: string };
type Props = { data: Data | null; request: string; dbId?: string; title: string; loginAsk: number; onBrief: (brief?: string) => void; onSaved: (id: string) => void; onDeleted: () => void; onList: (list: Saved[]) => void; onUser: (id: string) => void };

export default function Workspace({ data, request, dbId, title, loginAsk, onBrief, onSaved, onDeleted, onList, onUser }: Props) {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState(""), [password, setPassword] = useState("");
  const [versions, setVersions] = useState<Version[]>([]);
  const [name, setName] = useState(""), [note, setNote] = useState(""), [done, setDone] = useState("");
  const [ready, setReady] = useState(false), [guest, setGuest] = useState(false);
  const brief = data ? data.brief ?? toMarkdown(data) : "";

  useEffect(() => {
    const sub = db?.auth.onAuthStateChange((_, s) => { setSession(s); setReady(true); });
    return () => sub?.data.subscription.unsubscribe();
  }, []);
  useEffect(() => { if (loginAsk) setGuest(false); }, [loginAsk]);
  async function load() {
    const res = await db!.from("projects").select("id,title").order("created_at", { ascending: false });
    if (res.error) console.warn(res.error.message); else onList(res.data);
  }
  async function history(id: string) {
    const res = await db!.from("analysis_versions").select("*").eq("project_id", id).order("created_at", { ascending: false });
    if (res.error) console.warn(res.error.message); else setVersions(res.data);
  }
  useEffect(() => { onUser(session?.user.id ?? ""); if (session) load(); }, [session?.user.id]);
  useEffect(() => { setVersions([]); setNote(""); setDone(""); if (dbId && session) history(dbId); }, [dbId, session?.user.id]);

  async function auth(kind: "in" | "up" | "google") {
    const a = db!.auth;
    const res = kind === "google" ? await a.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin } })
      : kind === "up" ? await a.signUp({ email, password }) : await a.signInWithPassword({ email, password });
    setNote(res.error?.message ?? (kind === "up" ? "Check your email to confirm." : ""));
  }
  async function save() {
    let id = dbId;
    if (!id) {
      const res = await db!.from("projects").insert({ title }).select("id").single();
      if (res.error) return setNote(res.error.code === "PGRST205" ? "Saving isn’t set up yet." : res.error.message);
      id = res.data.id as string;
    }
    const res = await db!.from("analysis_versions").insert({ project_id: id, request, data: { ...data, brief } });
    if (res.error) return setNote(res.error.message);
    onSaved(id); setNote("Saved."); load(); history(id);
  }
  async function remove() {
    const res = await db!.from("projects").delete().eq("id", dbId!);
    if (res.error) return setNote(res.error.message);
    onDeleted(); load();
  }
  async function rename() {
    const res = await db!.from("projects").update({ title: name.trim() }).eq("id", dbId!);
    if (res.error) return setNote(res.error.message);
    setName(""); setNote("Renamed."); load();
  }
  function flash(message: string) { setDone(message); setTimeout(() => setDone(""), 2500); }
  async function copy() {
    try { await navigator.clipboard.writeText(brief); }
    catch {
      const box = document.createElement("textarea");
      box.value = brief; document.body.appendChild(box); box.select();
      const ok = document.execCommand("copy"); box.remove();
      if (!ok) return flash("Copy was blocked by the browser.");
    }
    flash("Copied to clipboard ✓");
  }
  function download(ext: "md" | "txt") {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([brief], { type: "text/plain" }));
    a.download = `brief.${ext}`; a.click(); URL.revokeObjectURL(a.href);
  }
  const titles = (v?: Version) => v?.data.requirements.map((r) => r.title) ?? [];
  const added = titles(versions[0]).filter((t) => !titles(versions[1]).includes(t));
  const removed = titles(versions[1]).filter((t) => !titles(versions[0]).includes(t));

  return (
    <section>
      {!db ? null : !session ? <>
        {ready && guest && <button className="quiet" onClick={() => setGuest(false)}>Log in to save</button>}
        {ready && !guest && createPortal(<div className="gate" role="dialog" aria-modal="true" aria-label="Log in"><div>
          <Logo /><h2>Welcome</h2><p>Log in to keep your projects.</p>
          <input type="email" aria-label="Email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" aria-label="Password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button className="auth primary" onClick={() => auth("in")}><LogIn size={18} />Log in</button>
          <button className="auth outline" onClick={() => auth("up")}><UserPlus size={18} />Create account</button>
          <div className="or">or</div>
          <button className="auth google" onClick={() => auth("google")}><Globe size={18} />Continue with Google</button>
          {note && <p role="status">{note}</p>}
          <button className="auth link" onClick={() => setGuest(true)}>Continue without an account</button>
        </div></div>, document.body)}
      </> : <div>
        <small>Signed in as {session.user.email}</small>
        {data && <button onClick={save}>Save version</button>}
        {dbId && <><input aria-label="New project name" placeholder="New name" value={name} onChange={(e) => setName(e.target.value)} /><button className="quiet" disabled={!name.trim()} onClick={rename}>Rename</button><button className="quiet" onClick={remove}>Delete project</button></>}
        <button className="quiet" onClick={() => db?.auth.signOut()}>Log out</button>
        {versions.length > 1 && <p>Since the previous version (matched by title). Added: {added.join(", ") || "none"}. Removed: {removed.join(", ") || "none"}.</p>}
      </div>}
      {note && <p role="status">{note}</p>}
      {data && <>
        <div data-page="brief"><h2>Project brief</h2>
        <details><summary>Edit the text</summary><textarea aria-label="Project brief" rows={16} value={brief} onChange={(e) => onBrief(e.target.value)} /></details>
        <button className="quiet" onClick={() => { onBrief(undefined); flash("Brief rebuilt from your latest requirements and scope ✓"); }}>Rebuild from latest edits</button>
        <button onClick={copy}>Copy</button>
        <button className="quiet" onClick={() => download("md")}>Download Markdown</button>
        <button className="quiet" onClick={() => download("txt")}>Download text</button>
        <button className="quiet" onClick={() => print()}>Save as PDF</button>
        {done && <p role="status" className="toast">{done}</p>}
        <BriefView text={brief} />
      </div></>}
    </section>
  );
}
