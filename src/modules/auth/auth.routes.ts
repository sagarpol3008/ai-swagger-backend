import { Router } from 'express';
import { authController } from './auth.controller';
import { requireAuth } from '@middlewares/auth.middleware';
import { validateBody } from '@middlewares/validate.middleware';
import { registerSchema, loginSchema } from './auth.validator';

const router = Router();

// ── POST /auth/register ───────────────────────────────────────────────────────

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Create a new account
 *     description: |
 *       Registers a new user, hashes the password with **bcrypt** (10 rounds),
 *       and immediately issues a signed **JWT** so the caller is authenticated
 *       without a separate login step.
 *
 *       **Password requirements**
 *       - At least 8 characters
 *       - At least one uppercase letter
 *       - At least one digit
 *       - At least one special character
 *
 *       Returns `409 Conflict` if the email is already registered.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequestBody'
 *           examples:
 *             typical:
 *               summary: Standard registration
 *               value:
 *                 name: Alice Smith
 *                 email: alice@example.com
 *                 password: Str0ng!Pass
 *             admin:
 *               summary: Admin user registration
 *               value:
 *                 name: Bob Admin
 *                 email: bob.admin@example.com
 *                 password: AdminP@ss1
 *     responses:
 *       201:
 *         description: Account created — token pair included
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *             example:
 *               success: true
 *               message: Account created successfully
 *               data:
 *                 user:
 *                   id: 123e4567-e89b-12d3-a456-426614174000
 *                   name: Alice Smith
 *                   email: alice@example.com
 *                   createdAt: '2026-05-17T12:00:00.000Z'
 *                 tokens:
 *                   accessToken: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
 *                   tokenType: Bearer
 *                   expiresIn: 3600
 *       409:
 *         $ref: '#/components/responses/Conflict'
 *       422:
 *         description: Request body failed validation
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *             example:
 *               success: false
 *               message: Validation failed
 *               errors:
 *                 - field: email
 *                   message: Must be a valid email address
 *                 - field: password
 *                   message: Password must contain at least one uppercase letter
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post(
  '/register',
  validateBody(registerSchema),
  authController.register.bind(authController),
);

// ── POST /auth/login ──────────────────────────────────────────────────────────

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Log in with email and password
 *     description: |
 *       Verifies credentials and issues a **JWT access token**.
 *
 *       The response time is constant regardless of whether the email exists,
 *       preventing **email-enumeration timing attacks**.
 *
 *       Returns `401 Unauthorized` for any credential mismatch — the error
 *       message intentionally does not distinguish between unknown email
 *       and wrong password.
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequestBody'
 *           examples:
 *             valid:
 *               summary: Valid credentials
 *               value:
 *                 email: alice@example.com
 *                 password: Str0ng!Pass
 *             invalid:
 *               summary: Wrong password (returns 401)
 *               value:
 *                 email: alice@example.com
 *                 password: wrongpassword
 *     responses:
 *       200:
 *         description: Authenticated — token pair included
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *             example:
 *               success: true
 *               message: Login successful
 *               data:
 *                 user:
 *                   id: 123e4567-e89b-12d3-a456-426614174000
 *                   name: Alice Smith
 *                   email: alice@example.com
 *                   createdAt: '2026-05-17T12:00:00.000Z'
 *                 tokens:
 *                   accessToken: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
 *                   tokenType: Bearer
 *                   expiresIn: 3600
 *       401:
 *         description: Invalid email or password
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: Invalid email or password
 *       422:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post('/login', validateBody(loginSchema), authController.login.bind(authController));

// ── GET /auth/profile ─────────────────────────────────────────────────────────

/**
 * @openapi
 * /auth/profile:
 *   get:
 *     tags: [Auth]
 *     summary: Get authenticated user's profile
 *     description: |
 *       Returns the profile of the currently authenticated user.
 *
 *       **Authorization required** — include the access token from login/register:
 *       ```
 *       Authorization: Bearer <accessToken>
 *       ```
 *
 *       Click **Authorize 🔒** in the top-right corner of Swagger UI to set
 *       the token globally for all protected endpoints.
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Authenticated user's profile
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ProfileResponse'
 *             example:
 *               success: true
 *               data:
 *                 id: 123e4567-e89b-12d3-a456-426614174000
 *                 name: Alice Smith
 *                 email: alice@example.com
 *                 createdAt: '2026-05-17T12:00:00.000Z'
 *       401:
 *         description: Missing, expired, or invalid Bearer token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               missing:
 *                 summary: No Authorization header
 *                 value:
 *                   success: false
 *                   message: 'Authorization header missing or malformed — expected: Bearer <token>'
 *               expired:
 *                 summary: Token expired
 *                 value:
 *                   success: false
 *                   message: Access token has expired — please log in again
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/profile', requireAuth, authController.profile.bind(authController));

export { router as authRouter };
