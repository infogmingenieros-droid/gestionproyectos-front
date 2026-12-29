import Skeleton from "../../../../../shared/components/Skeleton/Skeleton";

export default function DashboardSkeleton() {
  return (
    <div aria-busy="true">
      <div className="grid grid-cols-2 gap-2 @min-[42rem]:grid-cols-5">
        {["projects", "progress", "pending", "overdue", "blocked"].map((key) => (
          <div
            key={key}
            className="last:col-span-full @min-[42rem]:last:col-span-1 space-y-2 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
          >
            <Skeleton className="h-3 w-2/3" />
            <Skeleton className="h-6 w-1/3" />
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-4 @min-[54rem]:grid-cols-12">
        {[
          "@min-[54rem]:col-span-7 @min-[90rem]:col-span-6",
          "@min-[54rem]:col-span-5 @min-[90rem]:col-span-3",
          "hidden @min-[90rem]:block @min-[90rem]:col-span-3",
        ].map((col) => (
          <div key={col} className={col}>
            <Skeleton className="h-80 rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}
