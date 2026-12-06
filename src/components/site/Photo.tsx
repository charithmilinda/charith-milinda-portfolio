import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * A photo from Supabase Storage, resized automatically for each screen.
 * When there is no photo yet, a quiet striped placeholder is shown instead.
 */
export function Photo({
  src,
  alt,
  sizes,
  className,
  imgClassName,
  priority,
  placeholderLabel,
  cutout,
}: {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  placeholderLabel?: string;
  /** For cut-out portraits with a transparent background: no grey box behind, never cropped, sits on the bottom edge. */
  cutout?: boolean;
}) {
  return (
    <div className={cn("relative overflow-hidden", src && cutout ? "bg-transparent" : "bg-[#141414]", className)}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn(cutout ? "object-contain object-bottom" : "object-cover", imgClassName)}
        />
      ) : (
        <div
          role={placeholderLabel ? "img" : undefined}
          aria-label={placeholderLabel}
          aria-hidden={placeholderLabel ? undefined : true}
          className="absolute inset-0 flex items-center justify-center bg-[repeating-linear-gradient(135deg,#141414_0_14px,#171717_14px_28px)] text-center text-xs uppercase tracking-[0.08em] text-faint"
        >
          {placeholderLabel}
        </div>
      )}
    </div>
  );
}
