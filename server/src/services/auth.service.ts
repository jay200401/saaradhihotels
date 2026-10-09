import { User, IUser } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { hashPassword, comparePassword } from '../utils/password';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { ROLES } from '../utils/constants';

export async function registerUser(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
  marketingConsent?: boolean;
}) {
  const existing = await User.findOne({ $or: [{ email: input.email }, { phone: input.phone }] });
  if (existing) {
    throw ApiError.conflict('Email or phone already registered');
  }

  const passwordHash = await hashPassword(input.password);
  const user = await User.create({
    name: input.name,
    email: input.email,
    phone: input.phone,
    passwordHash,
    roles: [ROLES.CUSTOMER],
    marketingConsent: input.marketingConsent ?? false,
  });

  return issueTokens(user);
}

export async function loginUser(email: string, password: string) {
  const user = await User.findOne({ email, isDeleted: { $ne: true } });
  if (!user) throw ApiError.unauthorized('Invalid email or password');

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) throw ApiError.unauthorized('Invalid email or password');

  return issueTokens(user);
}

export function issueTokens(user: IUser) {
  const accessToken = signAccessToken({ sub: user.id, roles: user.roles });
  const refreshToken = signRefreshToken({ sub: user.id });
  return { user, accessToken, refreshToken };
}

export async function refreshAccessToken(refreshToken: string) {
  let payload: { sub: string };
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const user = await User.findById(payload.sub);
  if (!user || user.isDeleted) throw ApiError.unauthorized('User not found');

  return issueTokens(user);
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');

  const valid = await comparePassword(currentPassword, user.passwordHash);
  if (!valid) throw ApiError.badRequest('Current password is incorrect');

  user.passwordHash = await hashPassword(newPassword);
  await user.save();
}

export function sanitizeUser(user: IUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    roles: user.roles,
    loyaltyPoints: user.loyaltyPoints,
    loyaltyTier: user.loyaltyTier,
    marketingConsent: user.marketingConsent,
    addresses: user.addresses,
  };
}
