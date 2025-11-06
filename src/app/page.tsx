import { Suspense } from "react";
import SearchContainer from "@/components/SearchContainer";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;

  return (
    <main className="container py-4 text-dark">
      <h1 className="h3 fw-bold mb-3">Giphy Picker</h1>

      {/* components that use useSearchParams must be in Suspense*/}
      <Suspense fallback={null}>
        <SearchContainer initialQ={q} />
      </Suspense>
    </main>
  );
}
