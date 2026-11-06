import { Request, Response } from "express";
import { Not } from "typeorm";
import { AppDataSource } from "../data-source";
import { Situation } from "../entities/Situation";
import { PaginationService } from "../services/PaginationService";
import { situationSchema } from "../validators/schemas";
import { validate } from "../validators/validate";

const repository = AppDataSource.getRepository(Situation);

export class SituationController {
  // GET /situations?page=1&perPage=10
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
    const result = await validate(situationSchema, req.body);

    if (!result.valid) {
      return res.status(400).json({ message: "Dados inválidos.", errors: result.errors });
    }

    const duplicate = await repository.findOneBy({ nameSituation: result.data.nameSituation });
    if (duplicate) {
      return res.status(409).json({ message: "Já existe uma situação com esse nome." });
    }

    const situation = repository.create(result.data);
    await repository.save(situation);

    return res.status(201).json(situation);
  }

  // PUT /situations/:id
  static async update(req: Request, res: Response) {
    const { id } = req.params;

    const situation = await repository.findOneBy({ id: Number(id) });
    if (!situation) {
      return res.status(404).json({ message: "Situação não encontrada." });
    }

    const result = await validate(situationSchema, {
      nameSituation: req.body.nameSituation ?? situation.nameSituation,
    });

    if (!result.valid) {
      return res.status(400).json({ message: "Dados inválidos.", errors: result.errors });
    }

    const duplicate = await repository.findOne({
      where: { nameSituation: result.data.nameSituation, id: Not(situation.id) },
    });
    if (duplicate) {
      return res.status(409).json({ message: "Já existe uma situação com esse nome." });
    }

    situation.nameSituation = result.data.nameSituation;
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
