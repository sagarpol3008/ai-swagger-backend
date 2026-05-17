import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import { BaseService } from '@services/base.service';
import { AppError } from '@common/errors/AppError';
import { appConfig } from '@config/app.config';
import type {
  RegisterDTO,
  LoginDTO,
  StoredUser,
  UserProfile,
  JwtPayload,
  AuthTokens,
  AuthResponse,
} from './interfaces/auth.interface';

// ── In-memory store ───────────────────────────────────────────────────────────
// Replace with UsersRepository + a real database when you wire up persistence.
// The store lives at module scope so it survives across requests.

const userStore = new Map<string, StoredUser>();     // id   → StoredUser
const emailIndex = new Map<string, string>();         // email → id

// A structurally valid bcrypt hash used as a timing-safe placeholder during login.
// bcrypt.compare will always return false for any real password, but it takes
// the same time as a real comparison — preventing email-enumeration timing attacks.
const TIMING_SAFE_DUMMY_HASH = '$2a$10$TlEMJBhnoHSE3qwzqzjMnOnnkBh.ZnJsEKkBVPJoKcWMbgfWkuRVW';

export class AuthService extends BaseService {
  // ── Public methods ──────────────────────────────────────────────────────────

  async register(dto: RegisterDTO): Promise<AuthResponse> {
    const normalEmail = dto.email.toLowerCase();

    if (emailIndex.has(normalEmail)) {
      throw AppError.conflict('An account with this email address already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, appConfig.jwt.bcryptRounds);
    const id = randomUUID();

    const user: StoredUser = {
      id,
      name: dto.name.trim(),
      email: normalEmail,
      passwordHash,
      createdAt: new Date(),
    };

    userStore.set(id, user);
    emailIndex.set(normalEmail, id);
    this.logger.info('User registered', { id, email: normalEmail });

    return { user: this.toProfile(user), tokens: this.issueTokens(user) };
  }

  async login(dto: LoginDTO): Promise<AuthResponse> {
    const normalEmail = dto.email.toLowerCase();
    const userId = emailIndex.get(normalEmail);
    const user = userId ? userStore.get(userId) : undefined;

    // Always run bcrypt.compare — even when the user does not exist —
    // so that the response time gives no hint about whether the email is registered.
    const hash = user?.passwordHash ?? TIMING_SAFE_DUMMY_HASH;
    const passwordValid = await bcrypt.compare(dto.password, hash);

    if (!user || !passwordValid) {
      throw AppError.unauthorized('Invalid email or password');
    }

    this.logger.info('User authenticated', { id: user.id, email: user.email });
    return { user: this.toProfile(user), tokens: this.issueTokens(user) };
  }

  getProfile(userId: string): UserProfile {
    const user = userStore.get(userId);
    if (!user) throw AppError.notFound('User not found');
    return this.toProfile(user);
  }

  // ── Private helpers ─────────────────────────────────────────────────────────

  private issueTokens(user: StoredUser): AuthTokens {
    const payload: JwtPayload = { sub: user.id, email: user.email, name: user.name };

    const accessToken = jwt.sign(
      payload,
      appConfig.jwt.secret,
      { expiresIn: appConfig.jwt.expiresIn }, // number → seconds
    );

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: appConfig.jwt.expiresIn,
    };
  }

  private toProfile(user: StoredUser): UserProfile {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
    };
  }
}

export const authService = new AuthService();
