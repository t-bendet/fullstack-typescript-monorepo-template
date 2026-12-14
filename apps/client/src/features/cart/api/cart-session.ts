import type { QueryClient } from "@tanstack/react-query";
import { localCart } from "./local-cart";
import { serverCart } from "./server-cart";

export const cartKey = ["cart"] as const;

export async function switchCartOwner(
  client: QueryClient,
  userId: string | null,
) {
  if (userId) {
    try {
      await localCart.transfer(serverCart.sync);
    } catch (error) {
      // A failed merge must leave the guest items available and let sign-in finish.
      if (import.meta.env.DEV) console.warn("Cannot sync saved cart", error);
    }
  }
  client.removeQueries({ queryKey: cartKey });
}
