import { clerkMiddleware, requireAuth, getAuth } from "@clerk/express";

/**
 * Global Clerk middleware.
 * Attaches auth state (if any) to every request. Must be mounted
 * once, globally, before any routes in app.js.
 */
export const clerkGlobalMiddleware = clerkMiddleware();

/**
 * Route-level guard. Use on any router/route that must only be
 * accessible to a signed-in user. Throws 401 automatically if
 * there is no valid session.
 */
export const requireClerkAuth = requireAuth();

/**
 * Small helper to pull the authenticated Clerk userId out of the
 * request inside controllers, with a consistent field name.
 */
export const getUserId = (req) => {
  const { userId } = getAuth(req);
  return userId;
};
