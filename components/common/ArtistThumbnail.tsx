import { useState } from "react";
import { createPortal } from "react-dom";
import { HiUser } from "react-icons/hi";

const PREVIEW_MAX_WIDTH = 320;
const PREVIEW_MAX_HEIGHT = 240;
const PREVIEW_GAP = 8;

function resizeImageUrl(url: string, size: number) {
  return url.includes("pstatic.net")
    ? url.replace(/size=\d+(?=&|$)/, `size=${size}`)
    : url;
}

export function ArtistThumbnail({
  src,
  alt,
  className = "h-8 w-8",
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<DOMRect | null>(null);

  const centerY = anchor ? anchor.top + anchor.height / 2 : 0;

  if (!src || src === failedSrc) {
    return (
      <span
        title="이미지 없음"
        className={`flex shrink-0 items-center justify-center rounded-md bg-gray-200 text-gray-400 ${className}`}
      >
        <HiUser className="h-1/2 w-1/2" />
      </span>
    );
  }

  return (
    <>
      <img
        src={resizeImageUrl(src, 100)}
        alt={alt}
        className={`shrink-0 rounded-md object-cover object-top ${className}`}
        onError={() => setFailedSrc(src)}
        onMouseEnter={(e) => setAnchor(e.currentTarget.getBoundingClientRect())}
        onMouseLeave={() => setAnchor(null)}
      />
      {anchor &&
        createPortal(
          <img
            src={resizeImageUrl(src, 400)}
            alt=""
            className="pointer-events-none fixed z-50 rounded-lg bg-white shadow-xl transition-opacity delay-200 starting:opacity-0"
            style={{
              maxWidth: PREVIEW_MAX_WIDTH,
              maxHeight: PREVIEW_MAX_HEIGHT,
              left: anchor.right + PREVIEW_GAP,
              top: centerY,
              transform: `translate(
                min(0px, 100vw - ${anchor.right + PREVIEW_GAP * 2}px - 100%),
                max(${PREVIEW_GAP - centerY}px, min(-50%, 100vh - ${centerY + PREVIEW_GAP}px - 100%))
              )`,
            }}
          />,
          document.body,
        )}
    </>
  );
}
