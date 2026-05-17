import { logger } from '@utils/logger';

export abstract class BaseService {
  protected readonly logger = logger;

  protected paginate(total: number, page: number, limit: number) {
    return {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }
}
