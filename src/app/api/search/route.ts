import { NextRequest, NextResponse } from "next/server";

const BASE = "https://api.giphy.com/v1/gifs/search";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") ?? "";
  const limit = searchParams.get("limit") ?? "24";
  const offset = searchParams.get("offset") ?? "0";

  const url =
  `${BASE}?api_key=${process.env.GIPHY_API_KEY}` +
  `&q=${encodeURIComponent(query)}` +
  `&limit=${limit}&offset=${offset}&rating=g`;

  const response = await fetch(url, { next: { revalidate: 0 } });
  const status = response.status;

  if (!response.ok) {
    return NextResponse.json({ error: "upstream_error", status }, { status });
  }
  const json = await response.json();
  return NextResponse.json(json);
}
