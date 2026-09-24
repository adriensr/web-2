import { FindManyOptions, ObjectLiteral, Repository } from "typeorm";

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

export type PaginationOutcome<T> =
  | { valid: true; result: PaginatedResult<T> }
  | { valid: false; error: string };

const DEFAULT_PAGE = 1;
const DEFAULT_PER_PAGE = 10;
const MAX_PER_PAGE = 100;

function isPositiveInteger(value: unknown): boolean {
  if (value === undefined || value === "") return true; // não informado é válido, usa o default
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0;
}

export class PaginationService {
  static async paginate<T extends ObjectLiteral>(
    repository: Repository<T>,
    { page, perPage }: PaginationParams,
    options: FindManyOptions<T> = {}
  ): Promise<PaginationOutcome<T>> {
    if (!isPositiveInteger(page)) {
      return { valid: false, error: "O parâmetro 'page' deve ser um número inteiro positivo." };
    }

    if (!isPositiveInteger(perPage)) {
      return { valid: false, error: "O parâmetro 'perPage' deve ser um número inteiro positivo." };
    }

    if (perPage !== undefined && perPage !== "" && Number(perPage) > MAX_PER_PAGE) {
      return { valid: false, error: `O parâmetro 'perPage' não pode ser maior que ${MAX_PER_PAGE}.` };
    }

    const currentPage = page ? Number(page) : DEFAULT_PAGE;
    const take = perPage ? Number(perPage) : DEFAULT_PER_PAGE;
    const skip = (currentPage - 1) * take;

    const [data, total] = await repository.findAndCount({
      ...options,
      skip,
      take,
    });

    return {
      valid: true,
      result: {
        data,
        meta: {
          total,
          page: currentPage,
          perPage: take,
          lastPage: Math.max(Math.ceil(total / take), 1),
        },
      },
    };
  }
}
