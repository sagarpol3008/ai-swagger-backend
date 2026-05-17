import type { QueryOptions } from '@app-types/api.types';

export interface IRepository<T, ID = string> {
  findById(id: ID): Promise<T | null>;
  findAll(options?: QueryOptions): Promise<{ data: T[]; total: number }>;
  create(payload: Partial<T>): Promise<T>;
  update(id: ID, payload: Partial<T>): Promise<T | null>;
  delete(id: ID): Promise<boolean>;
  exists(id: ID): Promise<boolean>;
}
