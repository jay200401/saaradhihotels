import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { ApiError } from '../utils/ApiError';
import { setAuthCookies, clearAuthCookies } from '../utils/cookies';
import * as authService from '../services/auth.service';
import { User } from '../models/User';

export const register = catchAsync(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken } = await authService.registerUser(req.body);
  setAuthCookies(res, accessToken, refreshToken);
  res.status(201).json({ data: authService.sanitizeUser(user) });
});

export const login = catchAsync(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const { user, accessToken, refreshToken } = await authService.loginUser(email, password);
  setAuthCookies(res, accessToken, refreshToken);
  res.json({ data: authService.sanitizeUser(user) });
});

export const logout = catchAsync(async (_req: Request, res: Response) => {
  clearAuthCookies(res);
  res.status(204).send();
});

export const refresh = catchAsync(async (req: Request, res: Response) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw ApiError.unauthorized('No refresh token');
  const { user, accessToken, refreshToken } = await authService.refreshAccessToken(token);
  setAuthCookies(res, accessToken, refreshToken);
  res.json({ data: authService.sanitizeUser(user) });
});

export const me = catchAsync(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw ApiError.notFound('User not found');
  res.json({ data: authService.sanitizeUser(user) });
});
