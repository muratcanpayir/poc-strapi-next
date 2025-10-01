/* eslint-disable @typescript-eslint/no-explicit-any */
import Image from "next/image";
import Link from "next/link";
import { BlocksRenderer } from "@strapi/blocks-react-renderer";
import type { RootNode } from "@strapi/blocks-react-renderer";
import { strapiFetch, mediaURL } from "@/lib/strapi";
import { getCoverUrl } from "@/lib/media";

// --- utils ---
function fmt(d?: string) {
  if (!d) return "";
  return new Date(d).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// Next 15: params bazen promise + JSON string gelebilir; normalize edelim
async function normalizeParams(input: any): Promise<{ url: string }> {
  if (input && typeof input.then === "function") input = await input;
  if (input && typeof input === "object" && typeof input.value === "string") {
    try {
      return JSON.parse(input.value);
    } catch {}
  }
  if (typeof input === "string") return JSON.parse(input);
  return input as { url: string };
}

export default async function PostDetail({
  params,
}: {
  params:
    | { url: string }
    | Promise<{ url: string } | string | { value: string }>;
}) {
  const { url } = await normalizeParams(params);

  const { data } = await strapiFetch(
    `/api/posts?filters[url][$eq]=${encodeURIComponent(url)}&populate=*`
  );
  const post = Array.isArray(data) ? data[0] : data?.[0];
  if (!post) return <div>Not found</div>;

  const a: any = post.attributes ?? post;

  const title: string = a.Title ?? a.title ?? "";
  const description: string = a.Description ?? a.description ?? "";
  const publishedAt: string | undefined = a.publishedAt ?? a.PublishedAt;

  // ✅ Content: RootNode[] bekleyen BlocksRenderer'a uygun şekilde daralt
  const rawBlocks = a.Content ?? a.content;
  const blocks: RootNode[] = Array.isArray(rawBlocks) ? (rawBlocks as RootNode[]) : [];

  // ✅ Cover: dizi (Strapi media objeleri)
  // Önce large > medium > small > original sırasına göre seçelim.
  let coverPath: string | undefined;
  const coverArr = a.Cover ?? a.cover;

  if (Array.isArray(coverArr) && coverArr.length > 0) {
    const m = coverArr[0]; // ilk medya
    coverPath =
      m?.formats?.large?.url ??
      m?.formats?.medium?.url ??
      m?.formats?.small?.url ??
      m?.url;
  } else {
    // bazı durumlar için helper (data/array farklarına karşı)
    coverPath = getCoverUrl(coverArr);
  }

  const img = coverPath ? mediaURL(coverPath) : undefined;

  const categories: Array<{ Name?: string; name?: string; slug?: string }> =
    a.categories ?? [];

  return (
    <article className="max-w-3xl mx-auto">
      {/* breadcrumb */}
      <div className="mb-4 text-sm text-slate-500">
        <Link href="/" className="hover:underline">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/posts" className="hover:underline">All Posts</Link>
      </div>

      {/* title */}
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{title}</h1>

      {/* meta */}
      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-600">
        {publishedAt && <span>{fmt(publishedAt)}</span>}
        {categories?.length > 0 && (
          <>
            <span className="opacity-60">•</span>
            <div className="flex gap-2 flex-wrap">
              {categories.map((c: any) => (
                <span
                  key={c.documentId ?? c.slug ?? c.Name}
                  className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  {c.Name ?? c.name ?? c.slug}
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      {/* description */}
      {description && (
        <p className="mt-3 text-lg text-slate-700">{description}</p>
      )}

      {/* cover */}
      {img && (
        <div className="relative mt-6 aspect-[16/9] w-full overflow-hidden rounded-xl">
          <Image
            src={img}
            alt={title}
            fill
            sizes="(min-width: 768px) 800px, 100vw"
            className="object-cover"
          />
        </div>
      )}

      {/* content */}
      <div className="mt-8 prose prose-slate max-w-none">
        <BlocksRenderer content={blocks} />
      </div>
    </article>
  );
}
