import { Suspense } from "react";
import { NewBillScreen } from "@/components/NewBillScreen";
import { Skeleton } from "@/components/ui";

/**
 * The heading is deliberately outside the boundary. The form seeds its date
 * from today, which Cache Components will not freeze into static HTML, so it
 * has to render on the client - but if the whole segment sits inside Suspense
 * there is nothing static left to prerender, and Next drops the route from
 * instant-navigation validation. A static shell plus a dynamic body gives the
 * route something to paint the moment it is prefetched.
 */
export default function NewBillPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl sm:text-2xl font-bold tracking-[-0.02em]">New bill</h1>
      <Suspense fallback={<NewBillSkeleton />}>
        <NewBillScreen />
      </Suspense>
    </div>
  );
}

function NewBillSkeleton() {
  return (
    <div className="space-y-4" aria-busy>
      <Skeleton className="h-3.5 w-36" />
      <Skeleton className="h-36 w-full rounded-slip" />
      <Skeleton className="h-72 w-full rounded-slip" />
    </div>
  );
}
