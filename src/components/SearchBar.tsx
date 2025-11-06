"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { GIPHY_CONFIG } from "@/lib/constants";

type Props = {
  value: string;
  onChange: (query: string) => void;
};

export default function SearchBar({ value, onChange }: Props) {
  const [localValue, setLocalValue] = useState(value);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Sync local value when external value changes
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleChange = useCallback(
    (element: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = element.target.value;
      setLocalValue(newValue);

      // Debounce the onChange callback
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        onChange(newValue);
      }, GIPHY_CONFIG.DEBOUNCE_MS);
    },
    [onChange]
  );

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="mb-3">
      <label htmlFor="giphy-search" className="form-label fw-semibold text-dark">
        Search GIPHY
      </label>
      <input
        id="giphy-search"
        type="search"
        className="form-control"
        placeholder="Try: cats, disney, legos"
        value={localValue}
        onChange={handleChange}
        aria-label="Search GIFs"
      />
    </div>
  );
}
