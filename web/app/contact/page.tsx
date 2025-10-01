/* eslint-disable @typescript-eslint/no-explicit-any */
// app/contact/page.tsx
"use client";

import { useState } from "react";

type State = { loading: boolean; ok: boolean; error: string };

export default function ContactPage() {
  const [state, setState] = useState<State>({ loading: false, ok: false, error: "" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    setState({ loading: true, ok: false, error: "" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          subject: data.subject,
          message: data.message,
          // consent: data.consent === "on",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || "Failed");

      setState({ loading: false, ok: true, error: "" });
      form.reset();
    } catch (err: any) {
      setState({ loading: false, ok: false, error: err?.message || "Failed" });
    }
  }

  return (
    <div className="mx-auto max-w-xl py-8">
      <h1 className="text-2xl font-semibold mb-2">Contact Us</h1>
      <p className="text-slate-600 mb-6">
        Send us a message and we’ll get back to you.
      </p>

      <form onSubmit={onSubmit} className="grid gap-4">
        <label className="grid gap-1">
          <span className="text-sm">Name*</span>
          <input name="name" required className="border rounded px-3 py-2" />
        </label>

        <label className="grid gap-1">
          <span className="text-sm">Email*</span>
          <input type="email" name="email" required className="border rounded px-3 py-2" />
        </label>

        <label className="grid gap-1">
          <span className="text-sm">Subject</span>
          <input name="subject" className="border rounded px-3 py-2" />
        </label>

        <label className="grid gap-1">
          <span className="text-sm">Message*</span>
          <textarea name="message" required rows={6} className="border rounded px-3 py-2" />
        </label>

        {/* <label className="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" name="consent" />
          I agree to be contacted.
        </label> */}

        <button
          disabled={state.loading}
          className="rounded bg-black text-white px-4 py-2 disabled:opacity-50"
        >
          {state.loading ? "Sending..." : "Send"}
        </button>

        {state.ok && <p className="text-green-600 text-sm">Message sent ✅</p>}
        {state.error && <p className="text-red-600 text-sm">Error: {state.error}</p>}
      </form>
    </div>
  );
}
