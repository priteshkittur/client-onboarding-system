import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ClientsLoading() {
  return (
    <div aria-busy="true" aria-label="Loading clients" className="space-y-7">
      <div className="space-y-2">
        <Skeleton className="h-3 w-44" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-4 w-64 max-w-[75vw]" />
      </div>
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton className="h-8 w-20" key={index} />
            ))}
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-9 w-full sm:w-52" />
            <Skeleton className="h-9 w-28" />
          </div>
        </div>
        <div className="space-y-5 p-5">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton className="h-10 w-full" key={index} />
          ))}
        </div>
      </Card>
    </div>
  );
}
