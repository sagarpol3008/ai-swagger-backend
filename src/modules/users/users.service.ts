import { BaseService } from '@services/base.service';
import type { PaginationMeta } from '@app-types/api.types';
import { AppError } from '@common/errors/AppError';
import { usersRepository } from './users.repository';
import type { UserQueryOptions } from './users.repository';
import type { IUser, CreateUserDTO, UpdateUserDTO, UserResponse } from './interfaces/user.interface';
import type { UserQueryInput } from './users.validator';

export class UsersService extends BaseService {
  async findAll(query: UserQueryInput): Promise<{ data: UserResponse[]; meta: PaginationMeta }> {
    const opts: UserQueryOptions = {
      page: query.page,
      limit: query.limit,
      sort: query.sort,
      order: query.order,
      filters: { role: query.role, status: query.status, q: query.q },
    };

    const { data, total } = await usersRepository.findAll(opts);
    return {
      data: data.map(this.toResponse),
      meta: this.paginate(total, query.page, query.limit),
    };
  }

  async findById(id: string): Promise<UserResponse> {
    const user = await usersRepository.findById(id);
    if (!user) throw AppError.notFound(`User ${id} not found`);
    return this.toResponse(user);
  }

  async create(dto: CreateUserDTO): Promise<UserResponse> {
    const conflict = usersRepository.findByEmail(dto.email);
    if (conflict) throw AppError.conflict('A user with this email address already exists');

    this.logger.info('Creating user', { email: dto.email });
    const user = await usersRepository.create(dto);
    return this.toResponse(user);
  }

  async update(id: string, dto: UpdateUserDTO): Promise<UserResponse> {
    const existing = await usersRepository.findById(id);
    if (!existing) throw AppError.notFound(`User ${id} not found`);

    if (dto.email) {
      const conflict = usersRepository.findByEmail(dto.email);
      if (conflict && conflict.id !== id) {
        throw AppError.conflict('A user with this email address already exists');
      }
    }

    const updated = await usersRepository.update(id, dto);
    if (!updated) throw AppError.internal('Update failed unexpectedly');

    this.logger.info('Updated user', { id });
    return this.toResponse(updated);
  }

  async remove(id: string): Promise<void> {
    const existing = await usersRepository.findById(id);
    if (!existing) throw AppError.notFound(`User ${id} not found`);

    await usersRepository.delete(id);
    this.logger.info('Deleted user', { id });
  }

  private toResponse(user: IUser): UserResponse {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }
}

export const usersService = new UsersService();
