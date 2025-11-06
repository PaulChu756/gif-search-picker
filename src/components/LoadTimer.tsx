"use client";
import { useEffect, useState } from "react";

export default function LoadTimer() {
  const [ms, setMs] = useState<number | null>(null);

  useEffect(() => {
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (nav) {
      // html, css and js received
      const time = nav.responseEnd;           
      setMs(time);
    } else {
      setMs(performance.now());
    }
  }, []);

  if (ms == null) return null;
  return (
    <div style={
      {
        position:"fixed",
        right:12,
        bottom:12,
        padding:"6px 10px",
        background:"#0008",
        color:"#fff",
        borderRadius:8,
        fontSize:12}}>
      Loaded in {Math.round(ms)} ms
    </div>
  );
}
