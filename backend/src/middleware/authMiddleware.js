import AppError from "../utils/AppError.js";
import { COOKIE_NAME, verifyToken } from "../utils/token.js";

function extractToken(req) {
  const cookieToken = req.cookies?.[COOKIE_NAME];
  if (cookieToken) {
    return cookieToken;
  }

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const parts = authHeader.split(" ");
    if (parts[1]) {
      return parts[1];
    }
  }

  return null;
}

export function protect(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    throw new AppError("Not logged in", 401);
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  req.userId = decoded.id;
  req.userRole = decoded.role;
  next();
}

export function optionalAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return next();
  }

  try {
    const decoded = verifyToken(token);
    req.userId = decoded.id;
    req.userRole = decoded.role;
  } catch {
    req.userId = undefined;
    req.userRole = undefined;
  }

  next();
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.userRole)) {
      throw new AppError(
        "You do not have permission to perform this action",
        403
      );
    }
    next();
  };
}
