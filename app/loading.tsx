import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="min-h-screen bg-[#F8FAFC] px-5 py-16 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="mt-5 h-14 w-full max-w-2xl" />
        <Skeleton className="mt-4 h-24 w-full max-w-xl" />
      </div>
    </main>
  );
}
