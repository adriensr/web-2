import { Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { ProductCategory } from "../entities/ProductCategory";
import { PaginationService } from "../services/PaginationService";

const repository = AppDataSource.getRepository(ProductCategory);

export class ProductCategoryController {
  static async index(req: Request, res: Response) {
    const { page, perPage } = req.query;
    const outcome = await PaginationService.paginate(repository, {
      page: page as string,
      perPage: perPage as string,
    });

    if (!outcome.valid) {
      return res.status(400).json({ message: outcome.error });
    }

    return res.json(outcome.result);
  }

  static async show(req: Request, res: Response) {
    const { id } = req.params;
    const category = await repository.findOneBy({ id: Number(id) });

    if (!category) {
      return res.status(404).json({ message: "Categoria não encontrada." });
    }

    return res.json(category);
  }

  static async store(req: Request, res: Response) {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: "O campo name é obrigatório." });
    }

    const category = repository.create({ name });
    await repository.save(category);

    return res.status(201).json(category);
  }

  static async update(req: Request, res: Response) {
    const { id } = req.params;
    const { name } = req.body;

    const category = await repository.findOneBy({ id: Number(id) });
    if (!category) {
      return res.status(404).json({ message: "Categoria não encontrada." });
    }

    category.name = name ?? category.name;
    await repository.save(category);

    return res.json(category);
  }

  static async destroy(req: Request, res: Response) {
    const { id } = req.params;

    const category = await repository.findOneBy({ id: Number(id) });
    if (!category) {
      return res.status(404).json({ message: "Categoria não encontrada." });
    }

    await repository.remove(category);

    return res.status(204).send();
  }
}
