import type { IRepository } from '@interfaces/IRepository.interface';
import type { QueryOptions } from '@app-types/api.types';

/**
 * Generic in-memory stub — swap the body of each method with your ORM calls
 * (Prisma, TypeORM, Mongoose, etc.) without touching the rest of the codebase.
 */
export abstract class BaseRepository<T, ID = string> implements IRepository<T, ID> {
  abstract findById(id: ID): Promise<T | null>;
  abstract findAll(options?: QueryOptions): Promise<{ data: T[]; total: number }>;
  abstract create(payload: Partial<T>): Promise<T>;
  abstract update(id: ID, payload: Partial<T>): Promise<T | null>;
  abstract delete(id: ID): Promise<boolean>;

  async exists(id: ID): Promise<boolean> {
    const entity = await this.findById(id);
    return entity !== null;
  }
}
