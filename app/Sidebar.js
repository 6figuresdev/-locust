"use client";
import Link from "next/link"; import { usePathname } from "next/navigation"; import { Logo } from "./ui";
const N = [["Dashboard", "/launch"], ["My Portfolio", "/launch/portfolio"], ["Protected Exits", "/launch/exits"], ["Analytics", "/launch/analytics"], ["Settings", "/launch/settings"]];
export default function Sidebar() {
  const p = usePathname();
  return (<aside className="side glass"><Link href="/" className="sbrand"><Logo size={34} />LOCUST</Link><small>Exitability Intelligence &amp; MEV Protection Protocol</small>
    {N.map(([l, h]) => <Link key={h} href={h} className={"nav" + (p === h ? " on" : "")}>{l}</Link>)}
    <div className="built">Built on <b style={{ color: "var(--fg)" }}>Solana</b></div></aside>);
}
