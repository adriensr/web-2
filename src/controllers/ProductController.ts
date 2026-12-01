import { Request, Response } from "express";
import { FindOptionsSelect } from "typeorm";
import { AppDataSource } from "../data-source";
import { Product } from "../entities/Product";
import { PaginationService } from "../services/PaginationService";
import { productSchema } from "../validators/schemas";
import { validate } from "../validators/validate";

const repository = AppDataSource.getRepository(Product);

// Aula 23 - recupera dados de três tabelas (products + categoria + situação), só com os campos necessários
const productSelect: FindOptionsSelect<Product> = {
  id: true,
  name: true,
  slug: true,
  description: true,
  price: true,
  productCategoryId: true,
  productSituationId: true,
  createdAt: true,
  updatedAt: true,
  productCategory: { id: true, name: true },
  productSituation: { id: true, name: true },
};

const productRelations = { productCategory: true, productSituation: true };

export class ProductController {
  // GET /products?page=1&perPage=10
  static async index(req: Request, res: Response) {
    const { page, perPage } = req.query;
    const outcome = await PaginationService.paginate(
      repository,
      { page: page as string, perPage: perPage as string },
      { select: productSelect, relations: productRelations, order: { id: "ASC" } }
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
      select: productSelect,
      relations: productRelations,
    });

    if (!product) {
      return res.status(404).json({ message: "Produto não encontrado." });
    }

    return res.json(product);
  }

  // POST /products
  static async store(req: Request, res: Response) {
    const result = await validate(productSchema, req.body);

    if (!result.valid) {
      return res.status(400).json({ message: "Dados inválidos.", errors: result.errors });
    }

    // O slug é gerado automaticamente a partir do nome (veja a entity Product)
    const product = repository.create(result.data);
    await repository.save(product);

    return res.status(201).json(product);
  }

  // PUT /products/:id
  static async update(req: Request, res: Response) {
    const { id } = req.params;

    const product = await repository.findOneBy({ id: Number(id) });
    if (!product) {
      return res.status(404).json({ message: "Produto não encontrado." });
    }

    const result = await validate(productSchema, {
      name: req.body.name ?? product.name,
      description: req.body.description ?? product.description,
      price: req.body.price ?? product.price,
      productCategoryId: req.body.productCategoryId ?? product.productCategoryId,
      productSituationId: req.body.productSituationId ?? product.productSituationId,
    });

    if (!result.valid) {
      return res.status(400).json({ message: "Dados inválidos.", errors: result.errors });
    }

    product.name = result.data.name;
    product.description = result.data.description;
    product.price = result.data.price;
    product.productCategoryId = result.data.productCategoryId;
    product.productSituationId = result.data.productSituationId;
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
