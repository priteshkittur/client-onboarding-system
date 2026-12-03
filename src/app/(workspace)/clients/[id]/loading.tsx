import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ClientDetailLoading() {
  return (
    <div aria-busy="true" aria-label="Loading client details" className="space-y-6">
      <Card>
        <CardContent className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:p-7">
          <div className="flex items-start gap-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="space-y-3">
              <Skeleton className="h-7 w-48 max-w-[60vw]" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-64 max-w-[70vw]" />
            </div>
          </div>
          <Skeleton className="h-10 w-36" />
        </CardContent>
      </Card>
      <div className="flex gap-2 border-b border-slate-200 pb-2">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton className="h-10 w-28" key={index} />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Card key={index}>
            <CardHeader className="space-y-3">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-40" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
