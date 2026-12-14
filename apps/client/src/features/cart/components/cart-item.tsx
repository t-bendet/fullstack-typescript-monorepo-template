import { Button } from "@/components/ui/button";
import { QuantitySelector } from "@/components/ui/quantity-selector";
import currencyFormatter from "@/utils/formatters";
import { CartItemDTO } from "@repo/domain";
import { X } from "lucide-react";

interface CartItemProps {
  item: CartItemDTO;
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
  isUpdating: boolean;
}

export function CartItem({
  item,
  onUpdateQuantity,
  onRemove,
  isUpdating,
}: CartItemProps) {
  return (
    <div className="flex items-center gap-6 py-4 text-neutral-900">
      <img
        src={item.productImage}
        alt={item.cartLabel}
        className="h-16 w-16 rounded object-cover"
        width={64}
        height={64}
      />

      <div className="flex h-full flex-1 flex-col gap-1">
        <h3 className="text-sm font-bold uppercase">{item.cartLabel}</h3>
        <p className="text-sm text-neutral-500">
          {currencyFormatter(item.productPrice)}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <QuantitySelector
          value={item.quantity}
          onChange={onUpdateQuantity}
          disabled={isUpdating}
        />
        <Button
          variant="outline"
          size="sm"
          onClick={onRemove}
          aria-label={`Remove ${item.cartLabel}`}
          disabled={isUpdating}
          className="h-6 w-6 p-0 text-neutral-500 hover:text-red-600 sm:h-8 sm:w-8"
        >
          <X className="h-2 w-2" />
        </Button>
      </div>
    </div>
  );
}
