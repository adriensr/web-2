import { Request, Response } from "express";
import { Not } from "typeorm";
import { AppDataSource } from "../data-source";
import { ProductCategory } from "../entities/ProductCategory";
import { PaginationService } from "../services/PaginationService";
import { productCategorySchema } from "../validators/schemas";
import { validate } from "../validators/validate";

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
    const result = await validate(productCategorySchema, req.body);

    if (!result.valid) {
      return res.status(400).json({ message: "Dados inválidos.", errors: result.errors });
    }

    const duplicate = await repository.findOneBy({ name: result.data.name });
    if (duplicate) {
      return res.status(409).json({ message: "Já existe uma categoria com esse nome." });
    }

    const category = repository.create(result.data);
    await repository.save(category);

    return res.status(201).json(category);
  }

  static async update(req: Request, res: Response) {
    const { id } = req.params;
    const category = await repository.findOneBy({ id: Number(id) });
    if (!category) {
      return res.status(404).json({ message: "Categoria não encontrada." });
    }

    const result = await validate(productCategorySchema, { name: req.body.name ?? category.name });

    if (!result.valid) {
      return res.status(400).json({ message: "Dados inválidos.", errors: result.errors });
    }

    const duplicate = await repository.findOne({
      where: { name: result.data.name, id: Not(category.id) },
    });
    if (duplicate) {
      return res.status(409).json({ message: "Já existe uma categoria com esse nome." });
    }

    category.name = result.data.name;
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
