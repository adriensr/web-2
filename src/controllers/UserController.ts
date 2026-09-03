import { Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { User } from "../entities/User";
import { PaginationService } from "../services/PaginationService";

const repository = AppDataSource.getRepository(User);

export class UserController {
  // GET /users?page=1&perPage=10
  static async index(req: Request, res: Response) {
    const { page, perPage } = req.query;
    const result = await PaginationService.paginate(
      repository,
      { page: page as string, perPage: perPage as string },
      { relations: ["situation"] }
    );
    return res.json(result);
  }

  // GET /users/:id
  static async show(req: Request, res: Response) {
    const { id } = req.params;
    const user = await repository.findOne({
      where: { id: Number(id) },
      relations: ["situation"],
    });

    if (!user) {
      return res.status(404).json({ message: "Usuário não encontrado." });
    }

    return res.json(user);
  }

  // POST /users
  static async store(req: Request, res: Response) {
    const { name, email, situationId } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: "Os campos name e email são obrigatórios." });
    }

    const user = repository.create({ name, email, situationId });
    await repository.save(user);

    return res.status(201).json(user);
  }

  // PUT /users/:id
  static async update(req: Request, res: Response) {
    const { id } = req.params;
    const { name, email, situationId } = req.body;

    const user = await repository.findOneBy({ id: Number(id) });
    if (!user) {
      return res.status(404).json({ message: "Usuário não encontrado." });
    }

    user.name = name ?? user.name;
    user.email = email ?? user.email;
    user.situationId = situationId ?? user.situationId;
    await repository.save(user);

    return res.json(user);
  }

  // DELETE /users/:id
  static async destroy(req: Request, res: Response) {
    const { id } = req.params;

    const user = await repository.findOneBy({ id: Number(id) });
    if (!user) {
      return res.status(404).json({ message: "Usuário não encontrado." });
    }

    await repository.remove(user);

    return res.status(204).send();
  }
}
