// src/lib/auth/roles.js
// Shared (client + server) role definitions. Pure data, no secrets.

export const ROLES = ["guest", "host", "admin"];

export const ROLE_HOME = {
  guest: "/guest",
  host: "/host",
  admin: "/admin",
};

export const isRole = (value) => ROLES.includes(value);

export const hasRole = (user, allowed) => Boolean(user && allowed.includes(user.role));

export function dashboardLinks(role) {
  const labels = { guest: "My dashboard", host: "Host dashboard", admin: "Admin dashboard" };
  return [{ href: ROLE_HOME[role] ?? "/", label: labels[role] ?? "Dashboard" }];
}