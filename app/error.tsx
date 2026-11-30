"use client";

export default function Error({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-5">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-bold text-[#0F172A]">Something went wrong</h1>
        <p className="mt-3 text-sm leading-6 text-[#64748B]">
          We could not complete that request. Please try again.
        </p>
        <button
          type="button"
          onClick={retry}
          className="mt-6 rounded-xl bg-[#155EEF] px-5 py-3 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
