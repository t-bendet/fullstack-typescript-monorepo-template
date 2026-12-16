import { sessionQuery } from "@/features/session";
import {
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import type {
  CartProduct,
  CartQuantityChange,
  CartSummary,
} from "@repo/domain";
import { localCart } from "./local-cart";
import { serverCart } from "./server-cart";
import { privateQueryKey } from "@/features/session-change";

type CartSource = typeof localCart | typeof serverCart;

function useCartSource() {
  const { data: user } = useSuspenseQuery(sessionQuery);
  return {
    queryKey: [...privateQueryKey, "cart", user?.id ?? null],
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
  const { queryKey, source } = useCartSource();
  const client = useQueryClient();
  return useMutation({
    mutationKey: queryKey,
    mutationFn: async (input: T) => change(source, input),
    onMutate: () =>
      client.getQueryState(sessionQuery.queryKey)?.dataUpdateCount,
    onSuccess: async (cart, _, sessionVersion) => {
      const isCurrentSession = () =>
        sessionVersion !== undefined &&
        client.getQueryState(sessionQuery.queryKey)?.dataUpdateCount ===
          sessionVersion;
      if (!isCurrentSession()) return;
      await client.cancelQueries({ queryKey });
      if (isCurrentSession()) client.setQueryData(queryKey, cart);
    },
  });
}

export const useAddToCart = () =>
  useCartMutation((source, input: CartProduct) => source.add(input));
export const useUpdateCartItem = () =>
  useCartMutation((source, input: CartQuantityChange) => source.update(input));
export const useRemoveFromCart = () =>
  useCartMutation((source, id: string) => source.remove(id));
export const useClearCart = () =>
  useCartMutation<void>((source) => source.clear());
