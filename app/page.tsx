import Link from "next/link";
export default function Home() {
  return (<div className="space-y-12 py-10">
    <section className="space-y-4">
      <h1 className="max-w-2xl text-4xl font-bold sm:text-5xl">Turn Vague Project Requests Into Clear, Actionable Briefs.</h1>
      <p className="max-w-xl text-slate-600">Stop guessing what your clients mean. Extract requirements, identify missing details and prepare the right questions before development begins.</p>
      <Link href="/generator" className="btn inline-block">Create Your First Brief</Link>
    </section>
    <p className="max-w-2xl">Website requests often arrive as a few lines in a chat. Unstated pages, payments and deadlines become assumptions, then revisions and disputes.</p>
    <section><h2 className="mb-3 text-2xl font-bold">How it works</h2>
      <ol className="list-decimal space-y-1 pl-5"><li>Paste the client’s message.</li><li>AI sorts it into confirmed, unclear and missing, and every confirmed quote is checked against the message.</li><li>Review, edit, save and copy the brief.</li></ol>
    </section>
    <section className="grid gap-4 sm:grid-cols-2">
      <div className="card"><h3 className="font-semibold">Client writes</h3><p>“I need a modern website for my bakery next month with online ordering.”</p></div>
      <div className="card"><h3 className="font-semibold">Illustrative brief</h3><p>Confirmed: bakery website, online ordering.<br/>Unclear: “modern”, “next month”.<br/>Missing: payment method, delivery or pickup.</p></div>
    </section>
  </div>);
}
