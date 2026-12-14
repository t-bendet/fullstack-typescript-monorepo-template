import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerDescription,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { paths } from "@/config/paths";
import {
  useCart,
  useRemoveFromCart,
  useUpdateCartItem,
} from "@/features/cart/api/cart";
import { CartItem } from "@/features/cart/components/cart-item";
import currencyFormatter from "../format-price";
import CartIcon from "@/assets/icon-cart.svg?react";
import { ShoppingCart } from "lucide-react";
import { Link } from "react-router";

export function MiniCart() {
  const { data: cart, isLoading } = useCart();
  const updateCartItem = useUpdateCartItem();
  const removeFromCart = useRemoveFromCart();

  const isUpdating = updateCartItem.isPending || removeFromCart.isPending;

  return (
    <Drawer>
      <DrawerTrigger asChild>
        <button
          className="hover:*:fill-primary-500 focus-visible:*:fill-primary-500 relative cursor-pointer"
          aria-label="Open cart"
        >
          <CartIcon title="cart icon" />
          {cart && cart.itemCount > 0 && (
            <span className="bg-primary-500 absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold text-white">
              {cart.itemCount}
            </span>
          )}
        </button>
      </DrawerTrigger>
      <DrawerContent className="max-h-[90vh] p-2 text-neutral-900">
        <DrawerHeader>
          <DrawerTitle className="flex items-center gap-2">
            <p className="tracking-600 font-bold uppercase">
              cart ({cart?.itemCount || 0})
            </p>
          </DrawerTitle>
          <DrawerDescription className="sr-only">
            Review items, change quantities or remove items from your cart.
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto px-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="lg" />
            </div>
          ) : !cart?.items.length ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <ShoppingCart className="mb-4 h-16 w-16 text-neutral-300" />
              <p className="font-medium text-neutral-600">Your cart is empty</p>
              <p className="mt-2 text-sm text-neutral-500">
                Add items to get started
              </p>
            </div>
          ) : (
            <div>
              {cart.items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  onUpdateQuantity={(quantity) =>
                    updateCartItem.mutate({ id: item.id, quantity })
                  }
                  onRemove={() => removeFromCart.mutate(item.id)}
                  isUpdating={isUpdating}
                />
              ))}
            </div>
          )}
        </div>

        {cart && cart.items.length > 0 && (
          <DrawerFooter className="border-t">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-lg font-bold">Subtotal</span>
              <span className="text-lg font-bold">
                {currencyFormatter(cart.subtotal)}
              </span>
            </div>
            <DrawerClose asChild>
              <Button asChild variant="accent" size="lg">
                <Link to={paths.checkout}>Go to Checkout</Link>
              </Button>
            </DrawerClose>
            <DrawerClose asChild>
              <Button variant="outline" className="w-full">
                Continue Shopping
              </Button>
            </DrawerClose>
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
}
