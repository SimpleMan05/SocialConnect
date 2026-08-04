import { Link } from "react-router-dom";
import { APP_NAME_PRIMARY, APP_NAME_ACCENT } from "../../config/site";
import { cn } from "../../lib/utils";

interface WordmarkProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "text-lg",
  md: "text-xl",
  lg: "text-2xl",
};

export function Wordmark({ size = "md", className }: WordmarkProps) {
  return (
    <Link
      to="/"
      className={cn(
        "font-display font-bold text-zinc-900 dark:text-zinc-50",
        sizeClasses[size],
        className
      )}
    >
      {APP_NAME_PRIMARY}
      <span className="text-coral-500">{APP_NAME_ACCENT}</span>
    </Link>
  );
}