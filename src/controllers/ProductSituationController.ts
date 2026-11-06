import { Request, Response } from "express";
import { Not } from "typeorm";
import { AppDataSource } from "../data-source";
import { ProductSituation } from "../entities/ProductSituation";
import { PaginationService } from "../services/PaginationService";
import { productSituationSchema } from "../validators/schemas";
import { validate } from "../validators/validate";

const repository = AppDataSource.getRepository(ProductSituation);

export class ProductSituationController {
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
    const situation = await repository.findOneBy({ id: Number(id) });

    if (!situation) {
      return res.status(404).json({ message: "Situação de produto não encontrada." });
    }

    return res.json(situation);
  }

  static async store(req: Request, res: Response) {
    const result = await validate(productSituationSchema, req.body);

    if (!result.valid) {
      return res.status(400).json({ message: "Dados inválidos.", errors: result.errors });
    }

    const duplicate = await repository.findOneBy({ name: result.data.name });
    if (duplicate) {
      return res.status(409).json({ message: "Já existe uma situação de produto com esse nome." });
    }

    const situation = repository.create(result.data);
    await repository.save(situation);

    return res.status(201).json(situation);
  }

  static async update(req: Request, res: Response) {
    const { id } = req.params;
    const situation = await repository.findOneBy({ id: Number(id) });
    if (!situation) {
      return res.status(404).json({ message: "Situação de produto não encontrada." });
    }

    const result = await validate(productSituationSchema, { name: req.body.name ?? situation.name });

    if (!result.valid) {
      return res.status(400).json({ message: "Dados inválidos.", errors: result.errors });
    }

    const duplicate = await repository.findOne({
      where: { name: result.data.name, id: Not(situation.id) },
    });
    if (duplicate) {
      return res.status(409).json({ message: "Já existe uma situação de produto com esse nome." });
    }

    situation.name = result.data.name;
    await repository.save(situation);

    return res.json(situation);
  }

  static async destroy(req: Request, res: Response) {
    const { id } = req.params;

    const situation = await repository.findOneBy({ id: Number(id) });
    if (!situation) {
      return res.status(404).json({ message: "Situação de produto não encontrada." });
    }

    await repository.remove(situation);

    return res.status(204).send();
  }
}
