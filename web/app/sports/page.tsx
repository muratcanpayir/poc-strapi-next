/* eslint-disable @typescript-eslint/no-explicit-any */
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { strapiFetch, mediaURL } from "@/lib/strapi";
import { getCoverUrl } from "@/lib/media";

export default async function Sports() {
  // 1) Kategori id'yi bul (slug: sports)
  const catRes = await strapiFetch(
    `/api/categories?filters[slug][$eq]=sport&pagination[limit]=1`
  );
  const cat = Array.isArray(catRes.data) ? catRes.data[0] : catRes.data?.[0];
  if (!cat) return <div>No category “sports” found or not published.</div>;

  // 2) O kategori id'siyle postları getir
  const { data } = await strapiFetch(
    `/api/posts?filters[categories][id][$in]=${cat.id}&populate=*&sort=createdAt:desc`
  );

  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">Sports</h1>

      <div className="grid md:grid-cols-2 gap-4">
        {data?.map((item: any) => {
          const a = item.attributes ?? item;

          const title = a.Title ?? a.title ?? "";
          const url = a.url ?? a.URL ?? "";
          const description = a.Description ?? a.description ?? "";

          // ✅ Kapak url'ini tek yerden al (array/data array/single hepsi çalışır)
          const imgPath = getCoverUrl(a.Cover ?? a.cover);

          return (
            <Card key={item.id ?? a.documentId ?? title}>
              <CardContent className="p-5">
                {imgPath && (
                  <div className="mb-3 relative aspect-[16/9] w-full overflow-hidden rounded-lg">
                    <Image
                      src={mediaURL(imgPath)}
                      alt={title}
                      fill
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                )}

                <Link
                  href={`/posts/${url}`}
                  className="text-lg font-semibold hover:underline"
                >
                  {title}
                </Link>

                {description && (
                  <p className="text-slate-600 mt-2">{description}</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
