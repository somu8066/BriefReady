import test from "node:test";
import assert from "node:assert";
import { verify, AiSchema } from "../lib/brief.ts";
test("unsupported quotes move to unclear", () => {
  const e = { unclear:[], missing:[], notApplicable:[], deliverables:[], questions:[] };
  const ai = AiSchema.parse({ ...e, confirmed:[{ title:"Ordering", quote:"online   ordering" }, { title:"Payments", quote:"card payments" }, { title:"Empty" }] });
  const out = verify(ai, "I need online\nordering.");
  assert.deepEqual(out.confirmed.map(i => i.title), ["Ordering"]);
  assert.deepEqual(out.unclear.map(i => i.title), ["Payments","Empty"]);
});
