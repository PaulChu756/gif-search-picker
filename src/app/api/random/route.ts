import { NextRequest, NextResponse } from "next/server";

const BASE = "https://api.giphy.com/v1/gifs/random";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tag = searchParams.get("tag") ?? "";

  const url = `${BASE}?api_key=${
    process.env.GIPHY_API_KEY
  }&tag=${encodeURIComponent(tag)}&rating=g`;

  const response = await fetch(url, { next: { revalidate: 0 } });

  if (!response.ok)
    return NextResponse.json({ error: "upstream_error" }, { status: response.status });

  const json = await response.json();
  return NextResponse.json(json);
}
