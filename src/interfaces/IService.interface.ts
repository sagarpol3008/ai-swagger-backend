import type { QueryOptions, PaginationMeta } from '@app-types/api.types';

export interface IService<T, CreateDTO = Partial<T>, UpdateDTO = Partial<T>, ID = string> {
  findById(id: ID): Promise<T>;
  findAll(options?: QueryOptions): Promise<{ data: T[]; meta: PaginationMeta }>;
  create(dto: CreateDTO): Promise<T>;
  update(id: ID, dto: UpdateDTO): Promise<T>;
  remove(id: ID): Promise<void>;
}
