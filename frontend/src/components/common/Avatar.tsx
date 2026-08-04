import { cn } from "../../lib/utils";

interface AvatarProps {
  src?: string;
  alt: string;
  size?: number;
  className?: string;
}

export function Avatar({ src, alt, size = 36, className }: AvatarProps) {
  return (
    <div
      className={cn(
        "shrink-0 overflow-hidden rounded-full bg-plum-300 dark:bg-plum-600",
        className
      )}
      style={{ width: size, height: size }}
    >
      {src ? (
        <img src={src} alt={alt} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-xs font-medium text-white">
          {alt.charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
}
