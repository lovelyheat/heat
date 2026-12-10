"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { cn } from "@/lib/utils";

export const linkReset =
  "rounded-sm outline-none decoration-white/30 underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-white/30";

export function Section({
  title,
  href,
  aside,
  children,
}: {
  title: React.ReactNode;
  href?: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-5 flex min-h-7 items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 text-[14px] font-medium text-frost">
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className={cn("inline-flex items-center gap-2", linkReset)}>
              {title}
            </a>
          ) : (
            title
          )}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function SafeImg({
  src,
  alt,
  fallback = null,
  ...props
}: Omit<React.ComponentProps<"img">, "src" | "alt" | "onError"> & {
  src?: string | null;
  alt: string;
  fallback?: React.ReactNode;
}) {
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  if (!src || brokenSrc === src) return <>{fallback}</>;
  return <img {...props} src={src} alt={alt} decoding="async" onError={() => setBrokenSrc(src)} />;
}
