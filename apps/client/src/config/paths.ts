export const paths = {
  home: "/",
  checkout: "/checkout",
  login: "/auth/login",
  signup: "/auth/signup",
  profile: "/account/profile",
  security: "/account/security",
  orders: "/account/orders",
} as const;

export function authDestination(redirectTo: string | null) {
  if (
    !redirectTo ||
    !redirectTo.startsWith("/") ||
    redirectTo.startsWith("//") ||
    redirectTo.includes("\\") ||
    /[\t\r\n]/.test(redirectTo)
  ) {
    return paths.home;
  }
  return redirectTo;
}
