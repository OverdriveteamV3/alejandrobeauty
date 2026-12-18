import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

const LOGO_WIDTH = 1024;
const LOGO_HEIGHT = 341;

export function BrandWordmark({
  href = "/",
  src = "/branding/alejandro-labrador-beauty-logo.png",
  name = "Alejandro Labrador Beauty",
  className = "",
  imageClassName = "h-14 w-auto sm:h-[3.75rem] md:h-16",
  priority = false,
}: {
  href?: string;
  src?: string;
  name?: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn("inline-flex shrink-0", className)}
      aria-label={`${name} home`}
    >
      <Image
        src={src}
        alt=""
        width={LOGO_WIDTH}
        height={LOGO_HEIGHT}
        priority={priority}
        sizes="(max-width: 768px) 50vw, 280px"
        className={cn("h-auto max-w-full", imageClassName)}
      />
    </Link>
  );
}

/** Wide wordmark for page heroes — no circular frame. */
export const heroWordmarkImageClass =
  "w-[min(100%,280px)] sm:w-[320px] md:w-[360px] lg:w-[400px] xl:w-[440px]";