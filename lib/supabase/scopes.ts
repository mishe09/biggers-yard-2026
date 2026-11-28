// Three independent authentication cookie namespaces on the same origin.
// These are not separate databases. Server routes must verify the right role.
export type AuthScope = "guest" | "admin" | "officer";
export const authCookieName = (scope: AuthScope) => `by-${scope}-session`;
