export type GiphyItem = {
  id: string;
  title: string;
  images: {
    original_mp4?: { mp4: string };
    downsized_small?: { mp4: string };
    fixed_height_small?: { mp4: string };
    fixed_width_small?: { mp4: string };
    preview_mp4?: { mp4: string };
    preview_gif?: { url: string };
  };
};

export type GiphyApiResponse = {
  data: GiphyItem[];
  pagination: {
    total_count: number;
    count: number;
    offset: number;
  };
  meta: {
    status: number;
    message: string;
    response_id: string;
  };
};

export type GiphyRandomResponse = {
  data: GiphyItem;
  meta: {
    status: number;
    message: string;
    response_id: string;
  };
};

export function getMp4Url(item: GiphyItem): string | undefined {
  // Defensive check for malformed data
  if (!item || !item.images) return undefined;

  return (
    item.images.downsized_small?.mp4 ||
    item.images.fixed_height_small?.mp4 ||
    item.images.fixed_width_small?.mp4 ||
    item.images.preview_mp4?.mp4 ||
    item.images.original_mp4?.mp4
  );
}

export function hasMp4(item: GiphyItem): item is GiphyItem {
  return !!item && !!item.images && !!getMp4Url(item);
}

export function isValidGiphyItem(item: unknown): item is GiphyItem {
  if (!item || typeof item !== "object") return false;
  const obj = item as Record<string, unknown>;
  // Only validate critical fields, title can be missing/empty
  return (
    typeof obj.id === "string" &&
    obj.images !== null &&
    typeof obj.images === "object"
  );
}