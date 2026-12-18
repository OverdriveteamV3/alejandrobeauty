import Image from "next/image";
import Link from "next/link";

export function BrandWordmark({
  href = "/",
  className = "",
  imageClassName = "h-14 w-auto sm:h-[3.75rem] md:h-16",
}: {
  href?: string;
  className?: string;
  imageClassName?: string;
}) {
  return (
    <Link href={href} className={`inline-flex shrink-0 ${className}`} aria-label="Alejandro Labrador Beauty home">
      <Image
        src="/branding/alejandro-wordmark.svg"
        alt=""
        width={220}
        height={64}
        priority
        className={imageClassName}
      />
    </Link>
  );
}