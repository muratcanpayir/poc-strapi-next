/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/revalidate/route.ts
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

// Strapi entry'den slug'ı çekmek için küçük yardımcı
function pickSlug(entry: any) {
  return entry?.url || entry?.slug || entry?.URL || null;
}

export async function POST(req: Request) {
  // secret doğrulama (query veya header)
  const { searchParams } = new URL(req.url);
  const secret =
    searchParams.get("secret") || req.headers.get("x-next-secret") || "";

  if (
    process.env.REVALIDATE_SECRET &&
    secret !== process.env.REVALIDATE_SECRET
  ) {
    return NextResponse.json({ ok: false, message: "Invalid secret" }, { status: 401 });
  }

  // Strapi webhook payload'u değişebiliyor (v4/v5). Esnek parse edelim.
  let body: any = {};
  try {
    body = await req.json();
  } catch {
    // boş body vs durumları için yut
  }

  const event = body?.event || body?.type || "";                // ör: 'entry.publish'
  const model = body?.model || body?.uid || body?.collection || ""; // ör: 'api::post.post'
  const entry = body?.entry || body?.data || body?.document || {};

  // Revalidate edeceğimiz path'leri topla
  const paths = new Set<string>([
    "/",           // ana sayfa
    "/posts",      // tüm yazılar listesi
    "/technology", // kategori sayfaları (bizde 2 tane var)
    "/sports",
  ]);

  // Post publish/unpublish → detay sayfasını da revalidate et
  if (String(model).includes("post")) {
    const slug = pickSlug(entry);
    if (slug) paths.add(`/posts/${slug}`);
  }

  // Kategori publish/unpublish → kategori sayfasını da ekle
  if (String(model).includes("category")) {
    const cslug = entry?.slug;
    if (cslug) paths.add(`/${cslug}`); // ör: /technology
  }

  // Hepsini invalidate et
  for (const p of paths) {
    revalidatePath(p);
  }

  return NextResponse.json({
    ok: true,
    revalidated: Array.from(paths),
    event,
    model,
  });
}
