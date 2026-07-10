import Image from "next/image";
import { getPlatformLogoSrc } from "@/lib/constants";

export function PlatformLogo({
  platform,
  size = 16
}: {
  platform: string;
  size?: number;
}) {
  const src = getPlatformLogoSrc(platform);

  if (!src) {
    return null;
  }

  return (
    <Image
      alt=""
      aria-hidden="true"
      className="shrink-0 object-contain"
      height={size}
      style={{ borderRadius: Math.max(3, Math.round(size * 0.22)) }}
      src={src}
      width={size}
    />
  );
}
