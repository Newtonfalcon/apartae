// src/lib/auth/roles.js
// Shared (client + server) role definitions. Pure data, no secrets.

export const ROLES = ["guest", "host", "admin"];

export const ROLE_HOME = {
  guest: "/account",
  host: "/host",
  admin: "/admin",
};

export const isRole = (value) => ROLES.includes(value);

export const hasRole = (user, allowed) => Boolean(user && allowed.includes(user.role));

export function dashboardLinks(role) {
  const links = [{ href: "/account", label: "My account" }];
  if (role === "host") links.unshift({ href: "/host", label: "Host dashboard" });
  if (role === "admin") links.unshift({ href: "/admin", label: "Admin dashboard" });
  return links;
}