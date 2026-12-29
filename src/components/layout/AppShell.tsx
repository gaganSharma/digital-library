"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

function AppShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isReaderRoute = pathname.startsWith("/read/");

  if (isReaderRoute) {
    return <main className="min-h-screen">{children}</main>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<main className="min-h-screen">{children}</main>}>
      <AppShellInner>{children}</AppShellInner>
    </Suspense>
  );
}
