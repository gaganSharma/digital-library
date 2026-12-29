"use client";

import { useParams } from "next/navigation";
import { ReaderWorkspace } from "@/components/reader/ReaderWorkspace";

export default function ReadBookPage() {
  const params = useParams<{ id: string }>();
  const bookId = typeof params?.id === "string" ? params.id : "";

  return <ReaderWorkspace bookId={bookId} />;
}
