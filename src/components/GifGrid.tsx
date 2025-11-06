"use client";
import GifCard from "./GifCard";
import type { GiphyItem } from "@/lib/giphy";

type Props = { items: GiphyItem[] };

const GifGrid = ({ items }: Props) => (
  <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
    {items.map((item) => (
      <div className="col" key={item.id}>
        <GifCard item={item} />
      </div>
    ))}
  </div>
);

export default GifGrid;
