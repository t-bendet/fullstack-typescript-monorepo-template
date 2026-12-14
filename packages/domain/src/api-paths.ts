export const API_PREFIX = "/api/v1";

export const apiPaths = {
  health: "/health",
  signup: "/auth/signup",
  login: "/auth/login",
  logout: "/auth/logout",
  authStatus: "/auth/status",
  updatePassword: "/auth/updateMyPassword",
  me: "/users/me",
  updateMe: "/users/updateMe",
  deleteMe: "/users/deleteMe",
  users: "/users",
  user: "/users/:id",
  categories: "/categories",
  category: "/categories/:id",
  cart: "/cart",
  cartSync: "/cart/sync",
  cartItem: (cartItemId: string) => `/cart/items/${cartItemId}`,
} as const;
