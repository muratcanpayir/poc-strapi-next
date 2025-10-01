/* eslint-disable @typescript-eslint/no-explicit-any */


export function mediaURL(src?: string) {
  if (!src) return "";
  return src.startsWith("http") ? src : `${process.env.STRAPI_URL}${src}`;
}


export async function strapiFetch(path: string, init: RequestInit = {}) {
  const base = process.env.STRAPI_URL!;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${base}${normalizedPath}`;

  const headers = new Headers(init.headers as HeadersInit);

  const method = (init.method || "GET").toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD";
  let bodyToSend = init.body as any;

  const isFormData =
    typeof FormData !== "undefined" && bodyToSend instanceof FormData;
  const isBlob =
    typeof Blob !== "undefined" && bodyToSend instanceof Blob;
  const isArrayBuffer =
    typeof ArrayBuffer !== "undefined" && bodyToSend instanceof ArrayBuffer;


  if (hasBody && bodyToSend && typeof bodyToSend === "object" && !isFormData && !isBlob && !isArrayBuffer) {

    const wrapped =
      Object.prototype.hasOwnProperty.call(bodyToSend, "data")
        ? bodyToSend
        : { data: bodyToSend };

    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    bodyToSend = JSON.stringify(wrapped);
  }

  // Sunucu tarafında token varsa ekle
  if (process.env.STRAPI_TOKEN) {
    headers.set("Authorization", `Bearer ${process.env.STRAPI_TOKEN}`);
  }

  const res = await fetch(url, {
    ...init,
    method,
    body: bodyToSend,
    headers,
    next: { revalidate: 60, ...(init as any)?.next },
  });

  if (!res.ok) {
    let msg = `Strapi error ${res.status} (${res.statusText})`;
    try {
      // JSON gövdesini okumayı dene
      const errJson = await res.json();
      msg += ` – ${JSON.stringify(errJson)}`;
    } catch {
      try {
        // değilse text oku
        const errText = await res.text();
        if (errText) msg += ` – ${errText}`;
      } catch {
        // yoksun varsın
      }
    }
    throw new Error(msg);
  }

  return res.json();
}

/* -------------------------------------------------------
 * Opsiyonel helper'lar (şeker fonksiyonlar)
 * İstersen kullan, istersen direkt strapiFetch çağır.
 * -----------------------------------------------------*/

export function strapiGet(path: string, init: RequestInit = {}) {
  return strapiFetch(path, { ...init, method: "GET" });
}

export function strapiPost(path: string, body?: any, init: RequestInit = {}) {
  return strapiFetch(path, { ...init, method: "POST", body });
}

export function strapiPut(path: string, body?: any, init: RequestInit = {}) {
  return strapiFetch(path, { ...init, method: "PUT", body });
}

export function strapiDelete(path: string, init: RequestInit = {}) {
  return strapiFetch(path, { ...init, method: "DELETE" });
}
