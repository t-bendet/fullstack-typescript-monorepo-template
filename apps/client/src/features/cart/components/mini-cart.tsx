import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { paths } from "@/config/paths";
import {
  useCart,
  useRemoveFromCart,
  useUpdateCartItem,
} from "@/features/cart/api/get-cart";
import { CartItem } from "@/features/cart/components/cart-item";
import currencyFormatter from "@/utils/formatters";
import { ShoppingCart } from "lucide-react";
import { Link } from "react-router";

interface MiniCartProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MiniCart({ open, onOpenChange }: MiniCartProps) {
  const { data: cart, isLoading } = useCart();
  const updateCartItem = useUpdateCartItem();
  const removeFromCart = useRemoveFromCart();

  const isUpdating = updateCartItem.isPending || removeFromCart.isPending;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[90vh] p-2 text-neutral-900">
        <DrawerHeader>
          <DrawerTitle className="flex items-center gap-2">
            <p className="tracking-600 font-bold uppercase">
              cart ({cart?.itemCount || 0})
            </p>
          </DrawerTitle>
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
            <Button asChild variant="accent" size="lg">
              <Link to={paths.checkout} onClick={() => onOpenChange(false)}>
                Go to Checkout
              </Link>
            </Button>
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
