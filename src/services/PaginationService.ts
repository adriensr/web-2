import { FindManyOptions, FindOptionsWhere, ObjectLiteral, Repository } from "typeorm";

interface PaginationParams {
  page?: string | number;
  perPage?: string | number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    perPage: number;
    lastPage: number;
  };
}

const DEFAULT_PAGE = 1;
const DEFAULT_PER_PAGE = 10;
const MAX_PER_PAGE = 100;

export class PaginationService {
  static async paginate<T extends ObjectLiteral>(
    repository: Repository<T>,
    { page, perPage }: PaginationParams,
    options: FindManyOptions<T> = {}
  ): Promise<PaginatedResult<T>> {
    const currentPage = Math.max(Number(page) || DEFAULT_PAGE, 1);
    const take = Math.min(Number(perPage) || DEFAULT_PER_PAGE, MAX_PER_PAGE);
    const skip = (currentPage - 1) * take;

    const [data, total] = await repository.findAndCount({
      ...options,
      skip,
      take,
    });

    return {
      data,
      meta: {
        total,
        page: currentPage,
        perPage: take,
        lastPage: Math.max(Math.ceil(total / take), 1),
      },
    };
  }
}
