import { SafeRenderWithErrorBlock } from "@/components/errors/safe-render-with-error-block";
import { paths } from "@/config/paths";
import { categoriesQuery } from "@/features/categories/api/get-categories";
import { useSuspenseQuery } from "@tanstack/react-query";
import { NavLink } from "react-router";

function CategoryLinks() {
  const { data: categories } = useSuspenseQuery(categoriesQuery);
  return (
    <ul className="tracking-700 flex flex-col gap-4 text-xs font-bold uppercase md:col-span-2 md:flex-row md:gap-9 lg:col-span-1 lg:justify-end">
      <li>
        <NavLink
          className={({ isActive }) =>
            `link hover:text-primary-500 focus-visible:text-primary-500 ${isActive ? "text-primary-500" : ""}`
          }
          to={paths.home}
        >
          home
        </NavLink>
      </li>
      {categories.map(({ name }) => {
        return (
          <li key={name}>
            <span className="cursor-default text-neutral-100">{name}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function NavLinks() {
  return (
    <SafeRenderWithErrorBlock title="Error loading categories navigation">
      <CategoryLinks />
    </SafeRenderWithErrorBlock>
  );
}
