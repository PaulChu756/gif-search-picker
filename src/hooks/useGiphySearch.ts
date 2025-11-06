"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { hasMp4, type GiphyItem } from "@/lib/giphy";
import { getRandomGifs, searchGifs } from "@/lib/giphyApi";
import { getFromCache, saveToCache } from "@/lib/storage";
import { GIPHY_CONFIG } from "@/lib/constants";

export function useGiphySearch(initialQuery: string) {
  const [query, setQuery] = useState(initialQuery);
  const [items, setItems] = useState<GiphyItem[]>([]);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [rateHit, setRateHit] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const seen = useRef<Set<string>>(new Set());
  const cacheKey = useMemo(() => `cache:${query}`, [query]);

  // Initial load when query changes
  useEffect(() => {
    (async () => {
      setLoading(true);
      setRateHit(false);
      setOffset(0);
      setHasMore(true);
      seen.current = new Set();

      try {
        if (!query) {
          const raw = (await getRandomGifs(GIPHY_CONFIG.RANDOM_COUNT)).filter(hasMp4);
          raw.forEach((item) => seen.current.add(item.id));
          setItems(raw);
          return;
        }

        const result = await searchGifs(query, GIPHY_CONFIG.SEARCH_LIMIT, 0);

        if (!result.ok) {
          if (result.status === 429) setRateHit(true);

          // Try to load from cache
          const cached = getFromCache(cacheKey);
          if (cached) {
            cached.forEach((item) => seen.current.add(item.id));
            setItems(cached);
          } else {
            setItems([]);
          }
          return;
        }

        const raw: GiphyItem[] = (result.data.data ?? []).filter(hasMp4);
        raw.forEach((item) => seen.current.add(item.id));
        setItems(raw);
        saveToCache(cacheKey, raw);

        // Check if more results available
        if (result.data.pagination) {
          setHasMore(raw.length < result.data.pagination.total_count);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [query, cacheKey]);

  const loadMore = useCallback(async () => {
    if (!query || loadingMore) return;

    setLoadingMore(true);
    const next = offset + GIPHY_CONFIG.SEARCH_LIMIT;

    try {
      const result = await searchGifs(query, GIPHY_CONFIG.SEARCH_LIMIT, next);

      if (result.status === 429) setRateHit(true);
      if (!result.ok) return;

      const raw: GiphyItem[] = (result.data.data ?? []).filter(hasMp4);
      const unique = raw.filter((item) => !seen.current.has(item.id));
      unique.forEach((item) => seen.current.add(item.id));

      if (unique.length) {
        setItems((prev) => [...prev, ...unique]);
      }

      // Update offset and hasMore
      setOffset(next);
      if (result.data.pagination) {
        const totalLoaded = next + unique.length;
        setHasMore(totalLoaded < result.data.pagination.total_count);
      }
    } finally {
      setLoadingMore(false);
    }
  }, [query, offset, loadingMore]);

  return {
    query,
    setQuery,
    items,
    loading,
    loadingMore,
    rateHit,
    hasMore,
    loadMore,
  };
}
