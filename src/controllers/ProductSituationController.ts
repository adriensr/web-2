import { Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { ProductSituation } from "../entities/ProductSituation";
import { PaginationService } from "../services/PaginationService";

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
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: "O campo name é obrigatório." });
    }

    const situation = repository.create({ name });
    await repository.save(situation);

    return res.status(201).json(situation);
  }

  static async update(req: Request, res: Response) {
    const { id } = req.params;
    const { name } = req.body;

    const situation = await repository.findOneBy({ id: Number(id) });
    if (!situation) {
      return res.status(404).json({ message: "Situação de produto não encontrada." });
    }

    situation.name = name ?? situation.name;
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
