"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Re-checks the order every 5 s for up to 2 minutes while VNPay confirms. */
export function RefreshWhilePending() {
  const router = useRouter();
  useEffect(() => {
    let n = 0;
    const id = window.setInterval(() => {
      n += 1;
      if (n > 24) window.clearInterval(id);
      else router.refresh();
    }, 5000);
    return () => window.clearInterval(id);
  }, [router]);
  return null;
}
