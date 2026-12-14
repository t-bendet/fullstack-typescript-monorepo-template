import { sessionQuery } from "@/features/auth/api/session";
import {
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import type { CartQuantityChange, CartSummary } from "@repo/domain";
import { localCart, type NewItem } from "./local-cart";
import { serverCart } from "./server-cart";
import { cartKey } from "./cart-session";

type CartSource = typeof localCart | typeof serverCart;

function useCartSource() {
  const { data: user } = useSuspenseQuery(sessionQuery);
  return {
    ownerId: user?.id,
    queryKey: [...cartKey, user?.id ?? null],
    source: user ? serverCart : localCart,
  };
}

export function useCart() {
  const { queryKey, source } = useCartSource();
  return useQuery<CartSummary>({
    queryKey,
    queryFn: ({ signal }) => source.read(signal),
  });
}

function useCartMutation<T>(
  change: (source: CartSource, input: T) => CartSummary | Promise<CartSummary>,
) {
  const { ownerId, queryKey, source } = useCartSource();
  const client = useQueryClient();
  return useMutation({
    mutationKey: queryKey,
    mutationFn: async (input: T) => change(source, input),
    onSuccess: async (cart) => {
      await client.cancelQueries({ queryKey });
      if (client.getQueryData(sessionQuery.queryKey)?.id === ownerId) {
        client.setQueryData(queryKey, cart);
      }
    },
  });
}

export const useAddToCart = () =>
  useCartMutation((source, input: NewItem) => source.add(input));
export const useUpdateCartItem = () =>
  useCartMutation((source, input: CartQuantityChange) => source.update(input));
export const useRemoveFromCart = () =>
  useCartMutation((source, id: string) => source.remove(id));
export const useClearCart = () =>
  useCartMutation<void>((source) => source.clear());
