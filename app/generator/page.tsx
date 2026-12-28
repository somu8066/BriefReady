"use client";
import { useEffect, useState } from "react";
import { Brief, Item, Key, KEYS, LABELS, quoteFound, toText } from "@/lib/brief";
const STORE = "briefready";
const EXAMPLE = "I need a modern website for my bakery next month with online ordering.";
const TONE: Partial<Record<Key,string>> = { confirmed:"border-l-green-600", unclear:"border-l-amber-500", missing:"border-l-red-500" };
export default function Generator() {
  const [text,setText] = useState("");
  const [brief,setBrief] = useState<Brief|null>(null);
  const [saved,setSaved] = useState<Brief[]>([]);
  const [base,setBase] = useState<Brief|null>(null);
  const [busy,setBusy] = useState(false);
  const [msg,setMsg] = useState("");
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem(STORE) || "[]");
      if (Array.isArray(v)) setSaved(v.filter(b => b?.id && typeof b.request === "string" && KEYS.every(k => Array.isArray(b.sections?.[k]))));
    } catch { setMsg("Saved drafts could not be read."); }
  }, []);
  function persist(next:Brief[], note:string) {
    try { localStorage.setItem(STORE, JSON.stringify(next)); setSaved(next); setMsg(note); }
    catch { setMsg("This browser would not allow saving."); }
  }
  async function generate() {
    if (!text.trim()) return setMsg("Paste the client’s request first.");
    setBusy(true); setMsg("");
    try {
      const res = await fetch("/api/analyze", { method:"POST", body:JSON.stringify({ request:text }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const b = { id:crypto.randomUUID(), request:text, sections:data.sections };
      setBrief(b); setBase(b);
    } catch (e) { setMsg(e instanceof Error ? e.message : "Network error. Please retry."); }
    setBusy(false);
  }
  async function copy(value:string) {
    try { await navigator.clipboard.writeText(value); }
    catch {
      const t = document.createElement("textarea"); t.value = value; document.body.append(t); t.select();
      const ok = document.execCommand("copy"); t.remove();
      if (!ok) return setMsg("Copy failed. Select the text manually.");
    }
    setMsg("Copied.");
  }
  const set = (k:Key, items:Item[]) => setBrief(b => b && { ...b, sections:{ ...b.sections, [k]:items } });
  const patch = (k:Key, id:string, p:Partial<Item>) => set(k, brief!.sections[k].map(i => i.id===id ? { ...i, ...p } : i));
  const move = (from:Key, to:Key, it:Item) => setBrief(b => b && { ...b, sections:{ ...b.sections, [from]:b.sections[from].filter(i => i.id!==it.id), [to]:[...b.sections[to], it] } });
  return (<div className="space-y-5">
    <div className="card space-y-3">
      <label htmlFor="req" className="font-semibold">Client’s original request</label>
      <textarea id="req" className="field" rows={5} maxLength={5000} value={text} onChange={e => setText(e.target.value)} placeholder="I need a modern website for my bakery next month with online ordering. Customers should be able to browse products and place orders." />
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn" disabled={busy} onClick={generate}>{busy ? "Analysing…" : "Generate Brief"}</button>
        <button className="ghost" onClick={() => setText(EXAMPLE)}>Use example</button>
        <button className="ghost" onClick={() => setText("")}>Clear</button>
        <span className="text-sm text-slate-500">{text.length}/5000</span>
      </div>
    </div>
    <p role="status" className="text-sm font-medium text-indigo-800">{msg}</p>
    {saved.length > 0 && <div className="card space-y-2"><h2 className="font-semibold">Saved drafts</h2>
      {saved.map(s => <div key={s.id} className="flex items-center gap-2">
        <span className="flex-1 truncate text-sm">{s.request}</span>
        <button className="ghost" onClick={() => { setBrief(s); setBase(s); setText(s.request); }}>Open</button>
        <button className="ghost" onClick={() => persist(saved.filter(x => x.id!==s.id), "Draft deleted.")}>Delete</button>
      </div>)}
    </div>}
    {!brief ? <p className="text-slate-500">Your brief will appear here.</p> : <>
      <div className="flex flex-wrap gap-2">
        <button className="btn" onClick={() => { persist([brief, ...saved.filter(x => x.id!==brief.id)], "Changes saved."); setBase(brief); }}>Save changes</button>
        <button
  className="ghost"
  onClick={() => {
    setBrief(null);
    setBase(null);
    setText("");
    setMsg("Workspace reset successfully.");
  }}
>
  Reset
</button>
        <button className="ghost" onClick={() => copy([`Original request\n${brief.request}`, ...KEYS.map(k => toText(k, brief.sections[k]))].join("\n\n"))}>Copy complete brief</button>
      </div>
      <p className="text-sm text-slate-600">A matching quote doesn’t prove the interpretation is right. Review every item.</p>
      <section className="card"><div className="flex justify-between gap-2"><h2 className="font-semibold">Original client request</h2><button className="ghost" onClick={() => copy(brief.request)}>Copy</button></div><p className="mt-2 whitespace-pre-wrap break-words">{brief.request}</p></section>
      {KEYS.map(k => <section key={k} className={`card space-y-3 border-l-4 ${TONE[k] ?? ""}`}>
        <div className="flex justify-between gap-2"><h2 className="font-semibold">{LABELS[k]} ({brief.sections[k].length})</h2><button className="ghost" onClick={() => copy(toText(k, brief.sections[k]))}>Copy</button></div>
        {brief.sections[k].map(i => <div key={i.id} className="space-y-1 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-2">
            {k==="deliverables" && <input type="checkbox" aria-label="Completed" checked={i.done} onChange={e => patch(k,i.id,{ done:e.target.checked })} />}
            <input aria-label="Title" className="field font-medium" value={i.title} onChange={e => patch(k,i.id,{ title:e.target.value })} />
          </div>
          <textarea aria-label="Description" className="field" rows={2} value={i.detail} onChange={e => patch(k,i.id,{ detail:e.target.value })} />
          {(k==="confirmed" || k==="unclear") && <input aria-label="Supporting quote" placeholder="Supporting quote" className="field italic" value={i.quote} onChange={e => patch(k,i.id,{ quote:e.target.value })} />}
          {k==="confirmed" && (quoteFound(i.quote, brief.request) ? <p className="text-xs text-green-700">Quote found in request</p> : <p className="text-xs text-red-700">Unverified: quote not found in request</p>)}
          <div className="flex flex-wrap gap-2 text-sm">
            {k==="questions" && <select aria-label="Priority" className="ghost" value={i.priority} onChange={e => patch(k,i.id,{ priority:e.target.value as Item["priority"] })}><option>High</option><option>Medium</option><option>Low</option></select>}
            <select aria-label="Move to" className="ghost" value={k} onChange={e => { const to = e.target.value as Key;
              if (to==="confirmed" && !quoteFound(i.quote, brief.request)) return setMsg("Add an exact quote from the request before confirming this item.");
              move(k,to,i); }}>{KEYS.map(o => <option key={o} value={o}>{LABELS[o]}</option>)}</select>
            <button className="ghost" onClick={() => set(k, brief.sections[k].filter(x => x.id!==i.id))}>Delete</button>
          </div>
        </div>)}
        {k!=="confirmed" && <button className="ghost" onClick={() => set(k, [...brief.sections[k], { id:crypto.randomUUID(), title:"New item", detail:"", quote:"", priority:"Medium", done:false }])}>Add item</button>}
      </section>)}
    </>}
  </div>);
}
