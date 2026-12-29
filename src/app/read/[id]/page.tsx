"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { ReaderWorkspace } from "@/components/reader/ReaderWorkspace";

function ReadBookContent() {
  const params = useParams<{ id: string }>();
  const bookId = typeof params?.id === "string" ? params.id : "";

  return <ReaderWorkspace bookId={bookId} />;
}

export default function ReadBookPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
          Preparing reader...
        </div>
      }
    >
      <ReadBookContent />
    </Suspense>
  );
}
