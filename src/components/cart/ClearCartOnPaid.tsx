"use client";

import { useEffect } from "react";
import { useCart } from "./CartProvider";

/** Empties the bag once a paid order page is shown. */
export function ClearCartOnPaid() {
  const { clear, ready } = useCart();
  useEffect(() => {
    if (ready) clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once when storage is loaded
  }, [ready]);
  return null;
}
