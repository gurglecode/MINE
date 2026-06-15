import { cn } from "@/lib/utils/format";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "green" | "yellow" | "red" | "gray" | "blue" | "purple";
  className?: string;
}

const variants = {
  green: "bg-emerald-900/40 text-emerald-400 border-emerald-800",
  yellow: "bg-amber-900/40 text-amber-400 border-amber-800",
  red: "bg-red-900/40 text-red-400 border-red-800",
  gray: "bg-[#1a1a26] text-[#8888a0] border-[#2a2a3a]",
  blue: "bg-blue-900/40 text-blue-400 border-blue-800",
  purple: "bg-indigo-900/40 text-indigo-400 border-indigo-800",
};

export function Badge({ children, variant = "gray", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
