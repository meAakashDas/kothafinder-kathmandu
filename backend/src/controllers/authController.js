import bcrypt from "bcryptjs";
import AppError from "../utils/AppError.js";
import {
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
  signToken,
} from "../utils/token.js";
import { validateRegister, validateLogin } from "../utils/validator.js";
import { createUser, findByEmail, findById } from "../models/userModel.js";

export async function register(req, res) {
  const validationError = validateRegister(req.body);
  if (validationError) {
    throw new AppError(validationError, 400);
  }

  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const phone =
    req.body.phone && String(req.body.phone).trim() !== ""
      ? String(req.body.phone).trim()
      : null;
  const role = req.body.role || "seeker";

  if (role !== "seeker" && role !== "owner") {
    throw new AppError("Role must be either seeker or owner", 400);
  }

  const existingUser = await findByEmail(email);
  if (existingUser) {
    throw new AppError("Email already registered", 409);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser({
    name,
    email,
    passwordHash,
    phone,
    role,
  });

  res.status(201).json({
    message: "Registered successfully",
    user,
  });
}

export async function login(req, res) {
  const validationError = validateLogin(req.body);
  if (validationError) {
    throw new AppError(validationError, 400);
  }

  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);
  const isPasswordValid = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;

  if (!user || !isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = signToken(user.id, user.role);
  res.cookie(COOKIE_NAME, token, cookieOptions);

  res.status(200).json({
    message: "Logged in successfully",
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      is_verified: user.is_verified,
      created_at: user.created_at,
    },
  });
}

export async function me(req, res) {
  const user = await findById(req.userId);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }

  res.status(200).json({ user });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.status(200).json({
    message: "Logged out successfully",
  });
}
