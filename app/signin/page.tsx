"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import "./signin.css";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Sign in failed");
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : "/work");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
      setLoading(false);
    }
  };

  return (
    <main className="reds-signin">
      <section className="reds-signin-brand" aria-label="REDS Task Hub">
        <div className="reds-signin-wordmark"><span>REDS</span><sup>™</sup></div>
        <h1>Every REDS team on one task board.</h1>
        <p className="reds-signin-intro">Assign work, track progress and see what&apos;s late, by person and by team.</p>
        <ul className="reds-signin-teams" aria-label="Our teams">
          {teams.map(team => <li key={team.name} style={{ "--team-color": team.color } as React.CSSProperties}>
            <span className="reds-team-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{team.icon}</svg></span>
            <b>REDS {team.name}</b>
          </li>)}
        </ul>
        <p className="reds-signin-footnote">REDS™ Task Hub, glass edition. redsxp.com</p>
      </section>
      <section className="reds-signin-side" aria-label="Sign in to your workspace">
        <div className="reds-signin-card">
          <h2>Sign in</h2>
          <p className="reds-signin-card-intro">Welcome to the Task Hub. Sign in with your work account to continue.</p>
          {error && <div className="reds-signin-error" role="alert">{error}</div>}
          <form onSubmit={handleSubmit} className="reds-signin-form" aria-busy={loading}>
            <label htmlFor="signin-email">Work email</label>
            <input id="signin-email" type="email" autoComplete="email" placeholder="you@redsxp.com" value={email} onChange={e => setEmail(e.target.value)} required disabled={loading} />
            <label htmlFor="signin-password">Password</label>
            <div className="reds-signin-password">
              <input id="signin-password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} required disabled={loading} />
              <button type="button" className="reds-password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword(v => !v)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>{showPassword && <path d="m3 3 18 18"/>}</svg></button>
            </div>
            <button type="submit" disabled={loading} className="reds-signin-submit">{loading ? "Signing in…" : "Sign in to Task Hub"}</button>
          </form>
          <p className="reds-signin-account">New to REDS? <Link href="/signup">Create an account</Link></p>
          <p className="reds-signin-help">Need access to your team? Ask your workspace administrator for an invitation.</p>
        </div>
      </section>
    </main>
  );
}

const teams = [
  { name: "Software", color: "#38d1ff", icon: <path d="M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M13.6 4.5l-3.2 15" /> },
  { name: "Hardware", color: "#ffb547", icon: <><rect x="7" y="7" width="10" height="10" rx="2.2"/><rect x="10" y="10" width="4" height="4" rx=".8"/><path d="M10 3.5V7M14 3.5V7M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5"/></> },
  { name: "Design", color: "#ff6fb5", icon: <><path d="m12 2.8 5.4 9.4-5.4 9-5.4-9Z"/><circle cx="12" cy="12.4" r="1.7"/><path d="M12 2.8v7.9"/></> },
  { name: "Product", color: "#a98bff", icon: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></> },
  { name: "Procurement", color: "#5ad86a", icon: <><path d="M3 4h2.6l2.3 10.6h10.5l2.2-7.4H7"/><circle cx="9.6" cy="19.2" r="1.6"/><circle cx="17" cy="19.2" r="1.6"/></> },
  { name: "Media", color: "#ff8657", icon: <><rect x="3" y="6.2" width="12.5" height="11.6" rx="2.6"/><path d="m15.5 10.4 5.5-3.2v9.6l-5.5-3.2"/></> },
];
