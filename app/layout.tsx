import "./globals.css";
import Link from "next/link";
export const metadata = { title: "BriefReady", description: "From vague request to confirmed brief." };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>
    <nav className="mx-auto flex max-w-4xl items-center justify-between p-4">
      <Link href="/" className="text-lg font-bold text-indigo-800">BriefReady</Link>
      <Link href="/generator" className="btn">Start Reviewing</Link>
    </nav>
    <main className="mx-auto max-w-4xl p-4">{children}</main>
    <footer className="p-8 text-center text-sm text-slate-500">BriefReady: From vague request to confirmed brief.</footer>
  </body></html>);
}
