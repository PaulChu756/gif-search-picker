"use client";
import { memo, useEffect, useRef, useState } from "react";
import { GiphyItem, getMp4Url } from "@/lib/giphy";
import { GIPHY_CONFIG } from "@/lib/constants";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";

const GifCard = ({ item }: { item: GiphyItem }) => {
  const mp4 = getMp4Url(item);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const entry = useIntersectionObserver(videoRef, {
    threshold: GIPHY_CONFIG.INTERSECTION_THRESHOLD,
  });

  if (!mp4) return null;

  // Handle video playback based on visibility
  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;

    if (entry?.isIntersecting) {
      element.play().catch(() => {
        // Silently fail if autoplay is blocked
      });
    } else if (entry) {
      element.pause();
    }
  }, [entry]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(mp4);
      setCopied(true);
      setCopyError(false);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
      setCopyError(true);
      setTimeout(() => setCopyError(false), 2000);
    }
  };

  const buttonText = copied ? "Copied!" : copyError ? "Failed" : "Copy URL";
  const buttonClass = `btn mt-auto hover-outline ${copied ? "btn-success" : copyError ? "btn-danger" : "btn-primary"}`;

  return (
    <div className="card h-100 shadow-sm">
      <video
        ref={videoRef}
        className="card-img-top"
        src={mp4}
        poster={item.images.preview_gif?.url}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        aria-label={item.title || "GIF animation"}
      />
      <div className="card-body d-flex flex-column">
        <button
          className={buttonClass}
          onClick={copy}
          disabled={copied}
          aria-label={`Copy URL for ${item.title || "this GIF"}`}
        >
          {buttonText}
        </button>
      </div>
    </div>
  );
};

export default memo(GifCard);
