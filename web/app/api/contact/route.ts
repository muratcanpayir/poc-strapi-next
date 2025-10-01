/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/contact/route.ts
import { NextResponse } from "next/server";
import { strapiPost } from "@/lib/strapi";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, subject, message } = body ?? {};

    // basit doğrulama
    if (!name || !email || !message) {
      return NextResponse.json(
        { ok: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Strapi'ye kaydet (ContactMessage -> contact-messages)
    const created = await strapiPost("/api/contact-messages", {
      name,
      email,
      subject: subject ?? "",
      message,
    });

    return NextResponse.json({ ok: true, data: created?.data }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, error: e?.message || "Unexpected error" },
      { status: 500 }
    );
  }
}
