import { SafeRenderWithErrorBlock } from "@/components/errors/safe-render-with-error-block";
import { Container } from "@/components/ui/container";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { paths } from "@/config/paths";
import { UserDropdown } from "@/features/auth/components/user-dropdown";
import { MiniCart } from "@/features/cart/components/mini-cart";
import { NavLinks } from "@/features/categories/components/nav-links";
import { HomeIcon } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Link } from "react-router";
import NavBarDialog from "./nav-bar-dialog";

const desktop = window.matchMedia("(min-width: 64rem)");

function subscribe(listener: () => void) {
  desktop.addEventListener("change", listener);
  return () => desktop.removeEventListener("change", listener);
}

export function Navbar() {
  const isDesktop = useSyncExternalStore(subscribe, () => desktop.matches);
  return (
    <nav className="bg-neutral-900 max-md:border-b max-md:border-neutral-100/20">
      <Container>
        <div className="flex h-(--nav-bar-height) items-center justify-between md:border-b md:border-neutral-100/20">
          {!isDesktop && <NavBarDialog />}
          <Link
            to={paths.home}
            aria-label="Home"
            className="max-xs:hover:*:*:stroke-primary-400 max-xs:focus-visible:*:*:stroke-primary-500 xs:hover:*:*:fill-primary-500 xs:focus-visible:*:*:fill-primary-500 max-xs:pl-4 xs:max-lg:pl-11 max-lg:mr-auto"
          >
            <HomeIcon />
          </Link>
          {isDesktop && <NavLinks />}
          <div className="flex items-center gap-4">
            <SafeRenderWithErrorBlock
              title="Error loading user dropdown"
              fallback={<LoadingSpinner size="md" className="mr-12" />}
            >
              <UserDropdown />
            </SafeRenderWithErrorBlock>
            <MiniCart />
          </div>
        </div>
      </Container>
    </nav>
  );
}
