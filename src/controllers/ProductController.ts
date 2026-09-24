import { Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { Product } from "../entities/Product";
import { PaginationService } from "../services/PaginationService";

const repository = AppDataSource.getRepository(Product);

export class ProductController {
  // GET /products?page=1&perPage=10
  static async index(req: Request, res: Response) {
    const { page, perPage } = req.query;
    const outcome = await PaginationService.paginate(
      repository,
      { page: page as string, perPage: perPage as string },
      { relations: ["productCategory", "productSituation"] }
    );

    if (!outcome.valid) {
      return res.status(400).json({ message: outcome.error });
    }

    return res.json(outcome.result);
  }

  // GET /products/:id
  static async show(req: Request, res: Response) {
    const { id } = req.params;
    const product = await repository.findOne({
      where: { id: Number(id) },
      relations: ["productCategory", "productSituation"],
    });

    if (!product) {
      return res.status(404).json({ message: "Produto não encontrado." });
    }

    return res.json(product);
  }

  // POST /products
  static async store(req: Request, res: Response) {
    const { name, productCategoryId, productSituationId } = req.body;

    if (!name) {
      return res.status(400).json({ message: "O campo name é obrigatório." });
    }

    const product = repository.create({
      name,
      productCategoryId,
      productSituationId,
    });
    await repository.save(product);

    return res.status(201).json(product);
  }

  // PUT /products/:id
  static async update(req: Request, res: Response) {
    const { id } = req.params;
    const { name, productCategoryId, productSituationId } = req.body;

    const product = await repository.findOneBy({ id: Number(id) });
    if (!product) {
      return res.status(404).json({ message: "Produto não encontrado." });
    }

    product.name = name ?? product.name;
    product.productCategoryId = productCategoryId ?? product.productCategoryId;
    product.productSituationId = productSituationId ?? product.productSituationId;
    await repository.save(product);

    return res.json(product);
  }

  // DELETE /products/:id
  static async destroy(req: Request, res: Response) {
    const { id } = req.params;

    const product = await repository.findOneBy({ id: Number(id) });
    if (!product) {
      return res.status(404).json({ message: "Produto não encontrado." });
    }

    await repository.remove(product);

    return res.status(204).send();
  }
}
