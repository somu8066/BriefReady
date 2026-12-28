import { z } from "zod";
export const KEYS = ["confirmed","unclear","missing","notApplicable","deliverables","questions"] as const;
export type Key = (typeof KEYS)[number];
export const LABELS: Record<Key,string> = { confirmed:"Confirmed requirements", unclear:"Unclear requirements", missing:"Missing / not yet specified", notApplicable:"Not applicable", deliverables:"Deliverables checklist", questions:"Client questions" };
const item = z.object({ title:z.string().min(1), detail:z.string().default(""), quote:z.string().default(""), priority:z.enum(["High","Medium","Low"]).default("Medium"), done:z.boolean().default(false) });
const list = z.array(item);
export const AiSchema = z.object({ confirmed:list, unclear:list, missing:list, notApplicable:list, deliverables:list, questions:list });
export type Item = z.infer<typeof item> & { id:string };
export type Sections = Record<Key,Item[]>;
export type Brief = { id:string; request:string; sections:Sections };
const norm = (s:string) => s.replace(/\s+/g," ").trim();
export const quoteFound = (quote:string, request:string) => norm(quote) !== "" && norm(request).includes(norm(quote));
export function verify(ai:z.infer<typeof AiSchema>, request:string): Sections {
  const out = Object.fromEntries(KEYS.map(k => [k, ai[k].map(i => ({ ...i, done:false, id:crypto.randomUUID() }))])) as Sections;
  const bad = out.confirmed.filter(i => !quoteFound(i.quote, request));
  out.confirmed = out.confirmed.filter(i => quoteFound(i.quote, request));
  out.unclear.push(...bad.map(i => ({ ...i, detail:`Unverified: the quote was not found in the request. ${i.detail}` })));
  return out;
}
export function toText(k:Key, items:Item[]) {
  return `${LABELS[k]}\n` + (items.map(i => `- ${k==="deliverables" ? (i.done?"[x] ":"[ ] ") : ""}${k==="questions" ? `[${i.priority}] ` : ""}${i.title}${i.detail ? `: ${i.detail}` : ""}${i.quote ? ` (quote: “${i.quote}”)` : ""}`).join("\n") || "None");
}
