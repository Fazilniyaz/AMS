import { Suspense } from "react";
import { BillDetailScreen, BillDetailSkeleton } from "@/components/BillDetailScreen";

/**
 * params is a promise under Cache Components, and awaiting it is what makes
 * this route dynamic - so it is awaited inside the boundary, not above it.
 */
export default function BillDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<BillDetailSkeleton />}>
      <ResolveBill params={params} />
    </Suspense>
  );
}

async function ResolveBill({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BillDetailScreen id={id} />;
}
