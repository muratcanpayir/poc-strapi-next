/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import { strapiFetch } from "@/lib/strapi";

function fmt(d?: string) {
  if (!d) return "";
  return new Date(d).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function AllPosts() {
  // Alan adlarını güvenli almak için populate şart değil ama sorun çıkarmaz
  const { data } = await strapiFetch(
    `/api/posts?sort=createdAt:desc&pagination[pageSize]=100`
  );

  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">All Posts</h1>

      <ul className="space-y-2">
        {data?.map((p: any) => {
          const a = p.attributes ?? p; // bazı kurulumlarda attributes altında gelir
          const title: string = a.Title ?? a.title ?? "(Untitled)";
          const url: string | undefined = a.url ?? a.URL;
          const date: string | undefined =
            a.publishedAt ?? a.PublishedAt ?? a.createdAt ?? a.CreatedAt;

          if (!url) return null; // URL yoksa detay sayfasına gidemez

          return (
            <li key={p.id ?? a.documentId ?? url} className="flex items-center gap-3">
              <Link className="hover:underline font-medium" href={`/posts/${url}`}>
                {title}
              </Link>
              {date && (
                <span className="text-xs text-slate-500">· {fmt(date)}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
