// src/lib/auth/errors.js
// Server-side error type with a stable machine-readable code.

export class AuthError extends Error {
  constructor(code, message, status = 401) {
    super(message);
    this.name = "AuthError";
    this.code = code;
    this.status = status;
  }
}