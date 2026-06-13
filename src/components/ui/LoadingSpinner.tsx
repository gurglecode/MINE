import { cn } from "@/lib/utils/format";

export function LoadingSpinner({ className }: { className?: string }) {
  return (
    <svg
      className={cn("animate-spin text-indigo-400", className)}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-[#12121a] border border-[#2a2a3a] rounded-xl p-4 animate-pulse">
      <div className="flex items-start justify-between mb-3">
        <div className="space-y-2 flex-1">
          <div className="h-4 bg-[#2a2a3a] rounded w-3/4" />
          <div className="h-3 bg-[#2a2a3a] rounded w-1/3" />
        </div>
        <div className="h-8 w-16 bg-[#2a2a3a] rounded-lg ml-4" />
      </div>
      <div className="h-2 bg-[#2a2a3a] rounded-full" />
      <div className="flex gap-2 mt-3">
        <div className="h-6 w-20 bg-[#2a2a3a] rounded-full" />
        <div className="h-6 w-16 bg-[#2a2a3a] rounded-full" />
      </div>
    </div>
  );
}
