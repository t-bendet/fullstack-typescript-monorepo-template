import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { paths } from "@/config/paths";
import { useLogout } from "@/features/auth/api/mutations";
import { sessionQuery } from "@/features/auth/api/session";
import { useToast } from "@/hooks/use-toast";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ChevronsUpDown,
  IdCardLanyard,
  LogInIcon,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router";

function MenuLink({
  to,
  label,
  icon: Icon,
}: {
  to: string;
  label: string;
  icon?: LucideIcon;
}) {
  return (
    <DropdownMenuItem asChild className="cursor-pointer">
      <NavLink to={to} className="aria-[current=page]:text-primary-500">
        {label}
        {Icon && <Icon className="text-primary-500 ml-auto size-4" />}
      </NavLink>
    </DropdownMenuItem>
  );
}

function AccountMenu() {
  const toast = useToast();
  const navigate = useNavigate();
  const logout = useLogout();

  async function handleLogout() {
    try {
      await logout.mutateAsync();
    } catch {
      toast({
        title: "Logout failed",
        description: "Please try again",
        variant: "destructive",
      });
      return;
    }
    toast({ title: "Logged out successfully", description: "See you soon!" });
    await navigate(paths.home, { replace: true });
  }

  return (
    <>
      <DropdownMenuLabel>My Account</DropdownMenuLabel>
      <DropdownMenuSeparator className="mx-0 my-0" />
      <DropdownMenuGroup>
        <MenuLink to={paths.profile} label="Profile" />
        <MenuLink to={paths.security} label="Security" />
        <MenuLink to={paths.orders} label="Orders" />
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={handleLogout} disabled={logout.isPending}>
        Log out
        <LogOut className="text-primary-700 ml-auto size-4" />
      </DropdownMenuItem>
    </>
  );
}

export function UserDropdown() {
  const { data: user } = useSuspenseQuery(sessionQuery);
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button>
          <span className="sr-only">
            {user ? "Open user menu" : "Open anonymous menu"}
          </span>
          <span className="capitalize">hello {user?.name ?? "visitor"}!</span>
          <ChevronsUpDown className="ml-auto size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="bg-white text-black" align="center">
        {user ? (
          <AccountMenu />
        ) : (
          <>
            <MenuLink to={paths.login} label="Log in" icon={LogInIcon} />
            <MenuLink to={paths.signup} label="Sign up" icon={IdCardLanyard} />
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
