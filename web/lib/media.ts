/* eslint-disable @typescript-eslint/no-explicit-any */
// Strapi media objesinden en iyi uygun url'i seç
export function pickBestUrl(file: any): string | undefined {
  if (!file) return undefined;
  const f = file.formats || {};
  return (
    f.large?.url ||
    f.medium?.url ||
    f.small?.url ||
    f.thumbnail?.url ||
    file.url
  );
}

/**
 * Her tür Cover şekli için (array / data array / data object) güvenli url döndürür.
 * `field` -> a.Cover veya a.cover
 */
export function getCoverUrl(field: any): string | undefined {
  if (!field) return undefined;

  // 1) Doğrudan array (senin verin)
  if (Array.isArray(field) && field.length) {
    return pickBestUrl(field[0]);
  }

  // 2) .data array
  if (Array.isArray(field?.data) && field.data.length) {
    return pickBestUrl(field.data[0]?.attributes || field.data[0]);
  }

  // 3) .data tek obje
  if (field?.data) {
    return pickBestUrl(field.data.attributes || field.data);
  }

  // 4) attributes'lı tek obje
  if (field?.attributes) {
    return pickBestUrl(field.attributes);
  }

  // 5) son çare: doğrudan obje
  return pickBestUrl(field);
}
