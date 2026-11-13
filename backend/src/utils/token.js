import jwt from "jsonwebtoken";

export const COOKIE_NAME = "token";

const isProduction = process.env.NODE_ENV === "production";

export const clearCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: isProduction,
};

export const cookieOptions = {
  ...clearCookieOptions,
  maxAge: 24 * 60 * 60 * 1000,
};

export function signToken(userId, role) {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
}

export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}
