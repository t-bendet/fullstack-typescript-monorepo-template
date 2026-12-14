import HamburgerIcon from "@/assets/icon-hamburger.svg?react";
import { SafeRenderWithErrorBlock } from "@/components/errors/safe-render-with-error-block";
import { Button } from "@/components/ui/button";
import * as Dialog from "@radix-ui/react-dialog";
import { CategoryNavList } from "@/features/categories/components/category-nav-list";

export default function NavBarDialog() {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button className="hover:*:*:fill-primary-500 focus-visible:*:*:fill-primary-500 h-4 p-0">
          <span className="sr-only">Open main menu</span>
          <HamburgerIcon title="hamburger icon" />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 top-(--nav-bar-height) z-50 bg-neutral-300/40" />
        <Dialog.Content className="bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed inset-0 top-(--nav-bar-height) z-50 grid w-full max-w-full gap-4 rounded-lg rounded-t-none border p-6 shadow-lg duration-200 max-sm:overflow-scroll md:bottom-auto">
          <Dialog.Title className="sr-only">Main menu</Dialog.Title>
          <Dialog.Description className="sr-only">
            Product categories
          </Dialog.Description>
          <SafeRenderWithErrorBlock
            title="Error loading categories"
            containerClasses="mb-30"
          >
            <CategoryNavList />
          </SafeRenderWithErrorBlock>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
