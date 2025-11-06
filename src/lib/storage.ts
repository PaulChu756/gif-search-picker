import type { GiphyItem } from "./giphy";

export function saveToCache(key: string, data: GiphyItem[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn("Failed to cache results:", err);
  }
}

export function getFromCache(key: string): GiphyItem[] | null {
  try {
    const cached = localStorage.getItem(key);
    if (!cached) return null;
    return JSON.parse(cached) as GiphyItem[];
  } catch (err) {
    console.warn("Failed to retrieve cached results:", err);
    return null;
  }
}
