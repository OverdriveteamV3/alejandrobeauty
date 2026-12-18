import Image from "next/image";
import Link from "next/link";

export function BrandWordmark({ href = "/", className = "" }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={`inline-flex shrink-0 ${className}`} aria-label="Alejandro Labrador Beauty home">
      <Image
        src="/branding/alejandro-wordmark.svg"
        alt=""
        width={168}
        height={48}
        priority
        className="h-10 w-auto md:h-11"
      />
    </Link>
  );
}