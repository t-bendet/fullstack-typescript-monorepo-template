import type { MiddlewareFunction } from "react-router";

export const performanceMiddleware: MiddlewareFunction = async (
  _context,
  next,
) => {
  const start = performance.now();
  const response = await next();
  const duration = performance.now() - start;

  console.log(`Navigation took ${duration}ms`);

  return response;
};
