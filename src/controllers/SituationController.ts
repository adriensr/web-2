import { Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { Situation } from "../entities/Situation";
import { PaginationService } from "../services/PaginationService";

const repository = AppDataSource.getRepository(Situation);

export class SituationController {
  // GET /situations?page=1&perPage=10
  static async index(req: Request, res: Response) {
    const { page, perPage } = req.query;
    const result = await PaginationService.paginate(repository, {
      page: page as string,
      perPage: perPage as string,
    });
    return res.json(result);
  }

  // GET /situations/:id
  static async show(req: Request, res: Response) {
    const { id } = req.params;
    const situation = await repository.findOneBy({ id: Number(id) });

    if (!situation) {
      return res.status(404).json({ message: "Situação não encontrada." });
    }

    return res.json(situation);
  }

  // POST /situations
  static async store(req: Request, res: Response) {
    const { nameSituation } = req.body;

    if (!nameSituation) {
      return res.status(400).json({ message: "O campo nameSituation é obrigatório." });
    }

    const situation = repository.create({ nameSituation });
    await repository.save(situation);

    return res.status(201).json(situation);
  }

  // PUT /situations/:id
  static async update(req: Request, res: Response) {
    const { id } = req.params;
    const { nameSituation } = req.body;

    const situation = await repository.findOneBy({ id: Number(id) });
    if (!situation) {
      return res.status(404).json({ message: "Situação não encontrada." });
    }

    situation.nameSituation = nameSituation ?? situation.nameSituation;
    await repository.save(situation);

    return res.json(situation);
  }

  // DELETE /situations/:id
  static async destroy(req: Request, res: Response) {
    const { id } = req.params;

    const situation = await repository.findOneBy({ id: Number(id) });
    if (!situation) {
      return res.status(404).json({ message: "Situação não encontrada." });
    }

    await repository.remove(situation);

    return res.status(204).send();
  }
}
