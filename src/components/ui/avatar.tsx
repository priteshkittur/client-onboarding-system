import { cn } from "@/lib/utils";

const avatarColors = [
  "bg-[#e4f0e9] text-[#35644f]",
  "bg-[#f7eadb] text-[#9b6630]",
  "bg-[#e8e8f5] text-[#5b5c91]",
  "bg-[#f5e5e5] text-[#9b5555]",
];

export function Avatar({
  name,
  className,
  size = "md",
}: {
  name: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const colorIndex =
    name.split("").reduce((total, character) => total + character.charCodeAt(0), 0) %
    avatarColors.length;

  return (
    <span
      aria-label={name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold",
        avatarColors[colorIndex],
        size === "sm" && "h-8 w-8 text-[11px]",
        size === "md" && "h-10 w-10 text-xs",
        size === "lg" && "h-14 w-14 text-base",
        className,
      )}
    >
      {initials}
    </span>
  );
}
