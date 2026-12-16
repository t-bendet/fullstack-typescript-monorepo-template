import { Container } from "@/components/ui/container";
import { paths } from "@/config/paths";
import { HomeIcon } from "lucide-react";
import { Link } from "react-router";
import { NavLinks } from "@/features/categories/components/nav-links";

export const Footer = () => {
  return (
    <footer className="relative mt-auto bg-neutral-900 text-center">
      <Container classes="before:bg-primary-500 grid gap-y-12 pt-14 pb-10 before:absolute before:top-px before:h-1 before:w-28 before:justify-self-center before:content-[''] md:grid-cols-2 md:gap-y-8 md:text-left md:before:justify-self-start">
        <Link
          className="hover:*:*:fill-primary-500 focus-visible:*:*:fill-primary-500 max-md:mx-auto md:col-span-2 lg:col-span-1"
          aria-label="Home"
          to={paths.home}
        >
          <HomeIcon />
        </Link>
        <NavLinks />
      </Container>
    </footer>
  );
};
