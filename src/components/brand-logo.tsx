import Image from "next/image";

export function BrandLogo({ className, sizes }: { className: string; sizes: string }) {
  return (
    <Image
      src="/brand/8g-mart-logo.png"
      alt=""
      aria-hidden="true"
      width={1152}
      height={768}
      sizes={sizes}
      className={className}
    />
  );
}
