export { authRouter } from './auth.routes';
export { authService, AuthService } from './auth.service';
export { authController, AuthController } from './auth.controller';
export { registerSchema, loginSchema } from './auth.validator';
export type { RegisterInput, LoginInput } from './auth.validator';
export type {
  RegisterDTO,
  LoginDTO,
  StoredUser,
  UserProfile,
  JwtPayload,
  AuthTokens,
  AuthResponse,
  AuthenticatedUser,
} from './interfaces/auth.interface';
