"use client";
import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import SearchBar from "./SearchBar";
import GifGrid from "./GifGrid";
import LoadTimer from "./LoadTimer";
import { useGiphySearch } from "@/hooks/useGiphySearch";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";

type Props = { initialQ: string };

export default function SearchContainer({ initialQ }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    query,
    setQuery,
    items,
    loading,
    loadingMore,
    rateHit,
    hasMore,
    loadMore,
  } = useGiphySearch(initialQ);

  const handleQueryChange = useCallback(
    (nextQuery: string) => {
      setQuery(nextQuery);

      // Update URL
      const searchParams = new URLSearchParams();
      if (nextQuery) searchParams.set("q", nextQuery);
      const searchString = searchParams.toString();
      router.push(searchString ? `${pathname}?${searchString}` : pathname);
    },
    [pathname, router, setQuery]
  );

  // Infinite scroll setup
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const entry = useIntersectionObserver(sentinelRef, {
    root: null,
    // start fetching before the user hits the bottom
    rootMargin: "800px 0px 0px 0px",
    threshold: 0.25,
  });

  useEffect(() => {
    const shouldLoad =
      entry?.isIntersecting && hasMore && !loadingMore && !loading && query;

    if (shouldLoad) {
      loadMore();
    }
  }, [entry?.isIntersecting, hasMore, loadingMore, loading, query, loadMore]);

  return (
    <>
      <SearchBar value={query} onChange={handleQueryChange} />

      {rateHit && (
        <div className="alert alert-warning small mt-2">
          Hitting API rate limits, showing what we can.
        </div>
      )}

      {loading && <div className="text-muted mb-2">Loading...</div>}

      {!loading && query && items.length === 0 && (
        <div className="text-center text-muted py-5">
          <p className="mb-2">No GIFs found for &quot;{query}&quot;</p>
          <p className="small">Try a different search term</p>
        </div>
      )}

      <GifGrid items={items} />

      {hasMore && <div ref={sentinelRef} style={{ height: 1 }} aria-hidden />}

      <LoadTimer/>
    </>
  );
}
