import { Router } from 'express';
import { usersController } from './users.controller';
import { requireAuth } from '@middlewares/auth.middleware';
import { validateBody, validateQuery } from '@middlewares/validate.middleware';
import { createUserSchema, updateUserSchema, userQuerySchema } from './users.validator';

const router = Router();

// ── GET /users ────────────────────────────────────────────────────────────────

/**
 * @openapi
 * /users:
 *   get:
 *     tags: [Users]
 *     summary: List users
 *     description: |
 *       Returns a paginated, filterable list of users.
 *
 *       **Filters** are combinable: e.g. `?role=admin&status=active&q=alice`
 *
 *       **Sort** defaults to `createdAt desc` (newest first).
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *         description: Page number (1-based)
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 20 }
 *         description: Items per page (max 100)
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [name, email, createdAt, updatedAt]
 *           default: createdAt
 *         description: Field to sort by
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort direction
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [admin, user, moderator]
 *         description: Filter by role
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive, suspended]
 *         description: Filter by account status
 *       - in: query
 *         name: q
 *         schema: { type: string }
 *         description: Full-text search across name and email (case-insensitive)
 *     responses:
 *       200:
 *         description: Paginated user list
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserListResponse'
 *             examples:
 *               firstPage:
 *                 summary: First page, all users
 *                 value:
 *                   success: true
 *                   data:
 *                     - id: 550e8400-e29b-41d4-a716-446655440000
 *                       name: Alice Admin
 *                       email: alice@example.com
 *                       role: admin
 *                       status: active
 *                       createdAt: '2026-04-17T12:00:00.000Z'
 *                       updatedAt: '2026-04-17T12:00:00.000Z'
 *                     - id: 550e8400-e29b-41d4-a716-446655440001
 *                       name: Bob Moderator
 *                       email: bob@example.com
 *                       role: moderator
 *                       status: active
 *                       createdAt: '2026-04-27T12:00:00.000Z'
 *                       updatedAt: '2026-04-27T12:00:00.000Z'
 *                   meta:
 *                     page: 1
 *                     limit: 20
 *                     total: 5
 *                     totalPages: 1
 *               adminOnly:
 *                 summary: Filtered to admins only
 *                 value:
 *                   success: true
 *                   data:
 *                     - id: 550e8400-e29b-41d4-a716-446655440000
 *                       name: Alice Admin
 *                       email: alice@example.com
 *                       role: admin
 *                       status: active
 *                       createdAt: '2026-04-17T12:00:00.000Z'
 *                       updatedAt: '2026-04-17T12:00:00.000Z'
 *                   meta:
 *                     page: 1
 *                     limit: 20
 *                     total: 1
 *                     totalPages: 1
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       422:
 *         description: Invalid query parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *             example:
 *               success: false
 *               message: Validation failed
 *               errors:
 *                 - field: limit
 *                   message: Number must be less than or equal to 100
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get(
  '/',
  requireAuth,
  validateQuery(userQuerySchema),
  usersController.list.bind(usersController),
);

// ── POST /users ───────────────────────────────────────────────────────────────

/**
 * @openapi
 * /users:
 *   post:
 *     tags: [Users]
 *     summary: Create a user
 *     description: |
 *       Creates a new user account. The new account is always `active` on creation.
 *
 *       Returns `409 Conflict` if the email is already registered.
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUserRequestBody'
 *           examples:
 *             regularUser:
 *               summary: Create a regular user
 *               value:
 *                 name: Carol Newuser
 *                 email: carol@example.com
 *                 role: user
 *             adminUser:
 *               summary: Create an admin
 *               value:
 *                 name: Frank Admin
 *                 email: frank.admin@example.com
 *                 role: admin
 *             defaultRole:
 *               summary: Omit role — defaults to "user"
 *               value:
 *                 name: Grace Default
 *                 email: grace@example.com
 *     responses:
 *       201:
 *         description: User created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SingleUserResponse'
 *             example:
 *               success: true
 *               message: User created successfully
 *               data:
 *                 id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
 *                 name: Carol Newuser
 *                 email: carol@example.com
 *                 role: user
 *                 status: active
 *                 createdAt: '2026-05-17T10:00:00.000Z'
 *                 updatedAt: '2026-05-17T10:00:00.000Z'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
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
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post(
  '/',
  requireAuth,
  validateBody(createUserSchema),
  usersController.store.bind(usersController),
);

// ── GET /users/:id ────────────────────────────────────────────────────────────

/**
 * @openapi
 * /users/{id}:
 *   get:
 *     tags: [Users]
 *     summary: Get user by ID
 *     description: Returns a single user record by its UUID.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PathId'
 *     responses:
 *       200:
 *         description: User found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SingleUserResponse'
 *             example:
 *               success: true
 *               data:
 *                 id: 550e8400-e29b-41d4-a716-446655440000
 *                 name: Alice Admin
 *                 email: alice@example.com
 *                 role: admin
 *                 status: active
 *                 createdAt: '2026-04-17T12:00:00.000Z'
 *                 updatedAt: '2026-04-17T12:00:00.000Z'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/:id', requireAuth, usersController.show.bind(usersController));

// ── PATCH /users/:id ──────────────────────────────────────────────────────────

/**
 * @openapi
 * /users/{id}:
 *   patch:
 *     tags: [Users]
 *     summary: Update user
 *     description: |
 *       Partial update — supply only the fields you want to change.
 *       At least one field is required.
 *
 *       Returns `409 Conflict` if the new email is already used by another account.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PathId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateUserRequestBody'
 *           examples:
 *             changeName:
 *               summary: Rename a user
 *               value:
 *                 name: Alice Renamed
 *             suspend:
 *               summary: Suspend a user
 *               value:
 *                 status: suspended
 *             promote:
 *               summary: Promote to moderator
 *               value:
 *                 role: moderator
 *             multiField:
 *               summary: Change email and role together
 *               value:
 *                 email: alice.new@example.com
 *                 role: admin
 *     responses:
 *       200:
 *         description: User updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SingleUserResponse'
 *             example:
 *               success: true
 *               message: User updated successfully
 *               data:
 *                 id: 550e8400-e29b-41d4-a716-446655440000
 *                 name: Alice Renamed
 *                 email: alice@example.com
 *                 role: admin
 *                 status: active
 *                 createdAt: '2026-04-17T12:00:00.000Z'
 *                 updatedAt: '2026-05-17T11:00:00.000Z'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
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
 *                 - field: body
 *                   message: At least one field must be provided for update
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.patch(
  '/:id',
  requireAuth,
  validateBody(updateUserSchema),
  usersController.update.bind(usersController),
);

// ── DELETE /users/:id ─────────────────────────────────────────────────────────

/**
 * @openapi
 * /users/{id}:
 *   delete:
 *     tags: [Users]
 *     summary: Delete user
 *     description: |
 *       Permanently removes a user account. This action is **irreversible**.
 *
 *       Returns `204 No Content` on success (no body).
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/PathId'
 *     responses:
 *       204:
 *         $ref: '#/components/responses/NoContent'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.delete('/:id', requireAuth, usersController.destroy.bind(usersController));

export { router as usersRouter };
