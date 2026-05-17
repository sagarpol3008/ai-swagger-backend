import { randomUUID } from 'crypto';
import { BaseRepository } from '@repositories/base.repository';
import type { QueryOptions } from '@app-types/api.types';
import type { IUser, UserFilters } from './interfaces/user.interface';

// ── In-memory store ───────────────────────────────────────────────────────────

const userStore = new Map<string, IUser>();
const emailIndex = new Map<string, string>(); // email → id

function seed(): void {
  const now = new Date();
  const daysAgo = (n: number) => new Date(now.getTime() - n * 24 * 60 * 60 * 1000);

  const users: IUser[] = [
    {
      id: randomUUID(),
      name: 'Alice Admin',
      email: 'alice@example.com',
      role: 'admin',
      status: 'active',
      createdAt: daysAgo(30),
      updatedAt: daysAgo(30),
    },
    {
      id: randomUUID(),
      name: 'Bob Moderator',
      email: 'bob@example.com',
      role: 'moderator',
      status: 'active',
      createdAt: daysAgo(20),
      updatedAt: daysAgo(20),
    },
    {
      id: randomUUID(),
      name: 'Charlie User',
      email: 'charlie@example.com',
      role: 'user',
      status: 'active',
      createdAt: daysAgo(10),
      updatedAt: daysAgo(10),
    },
    {
      id: randomUUID(),
      name: 'Diana Inactive',
      email: 'diana@example.com',
      role: 'user',
      status: 'inactive',
      createdAt: daysAgo(7),
      updatedAt: daysAgo(3),
    },
    {
      id: randomUUID(),
      name: 'Eve Suspended',
      email: 'eve@example.com',
      role: 'user',
      status: 'suspended',
      createdAt: daysAgo(5),
      updatedAt: daysAgo(1),
    },
  ];

  for (const user of users) {
    userStore.set(user.id, user);
    emailIndex.set(user.email, user.id);
  }
}

seed();

// ── Extended query options ────────────────────────────────────────────────────

export interface UserQueryOptions extends QueryOptions {
  filters?: UserFilters;
}

// ── Repository ────────────────────────────────────────────────────────────────

export class UsersRepository extends BaseRepository<IUser> {
  async findById(id: string): Promise<IUser | null> {
    return userStore.get(id) ?? null;
  }

  findByEmail(email: string): IUser | null {
    const id = emailIndex.get(email.toLowerCase());
    if (!id) return null;
    return userStore.get(id) ?? null;
  }

  async findAll(options: UserQueryOptions = {}): Promise<{ data: IUser[]; total: number }> {
    const {
      page = 1,
      limit = 20,
      sort = 'createdAt',
      order = 'desc',
      filters = {},
    } = options;

    let results = [...userStore.values()];

    if (filters.role) {
      results = results.filter((u) => u.role === filters.role);
    }

    if (filters.status) {
      results = results.filter((u) => u.status === filters.status);
    }

    if (filters.q) {
      const q = filters.q.toLowerCase();
      results = results.filter(
        (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
      );
    }

    results.sort((a, b) => {
      const aVal = a[sort as keyof IUser];
      const bVal = b[sort as keyof IUser];

      let cmp = 0;
      if (aVal instanceof Date && bVal instanceof Date) {
        cmp = aVal.getTime() - bVal.getTime();
      } else if (typeof aVal === 'string' && typeof bVal === 'string') {
        cmp = aVal.localeCompare(bVal);
      }

      return order === 'asc' ? cmp : -cmp;
    });

    const total = results.length;
    const data = results.slice((page - 1) * limit, page * limit);

    return { data, total };
  }

  async create(payload: Partial<IUser>): Promise<IUser> {
    const now = new Date();
    const user: IUser = {
      id: randomUUID(),
      name: payload.name ?? '',
      email: (payload.email ?? '').toLowerCase(),
      role: payload.role ?? 'user',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };

    userStore.set(user.id, user);
    emailIndex.set(user.email, user.id);

    return user;
  }

  async update(id: string, payload: Partial<IUser>): Promise<IUser | null> {
    const existing = userStore.get(id);
    if (!existing) return null;

    if (payload.email && payload.email !== existing.email) {
      emailIndex.delete(existing.email);
      emailIndex.set(payload.email.toLowerCase(), id);
      payload.email = payload.email.toLowerCase();
    }

    const updated: IUser = { ...existing, ...payload, id, updatedAt: new Date() };
    userStore.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const user = userStore.get(id);
    if (!user) return false;
    emailIndex.delete(user.email);
    userStore.delete(id);
    return true;
  }
}

export const usersRepository = new UsersRepository();
