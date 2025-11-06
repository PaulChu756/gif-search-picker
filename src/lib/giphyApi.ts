import type { GiphyApiResponse, GiphyItem, GiphyRandomResponse } from "./giphy";
import { GIPHY_CONFIG } from "./constants";

type ApiSuccess = {
  ok: true;
  status: number;
  data: GiphyApiResponse;
};

type ApiError = {
  ok: false;
  status: number;
  error: string;
};

export type ApiResult = ApiSuccess | ApiError;

export async function searchGifs(
  query: string,
  limit = GIPHY_CONFIG.SEARCH_LIMIT,
  offset = 0
): Promise<ApiResult> {
  try {
    const response = await fetch(
      `/api/search?q=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}`
    );

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        error: response.status === 429 ? "Rate limit exceeded" : response.statusText,
      };
    }

    const data: GiphyApiResponse = await response.json();
    return { ok: true, status: response.status, data };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      error: error instanceof Error ? error.message : "Network error",
    };
  }
}

export async function getRandomGifs(num = GIPHY_CONFIG.RANDOM_COUNT): Promise<GiphyItem[]> {
  try {
    const responses = await Promise.all([...Array(num)].map(() => fetch("/api/random")));
    const jsons: GiphyRandomResponse[] = await Promise.all(
      responses.map((item) => item.json())
    );
    return jsons.map((item) => item.data);
  } catch (error) {
    console.warn("Failed to fetch random GIFs:", error);
    return [];
  }
}
