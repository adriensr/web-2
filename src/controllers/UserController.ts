import { Request, Response } from "express";
import { Not } from "typeorm";
import { AppDataSource } from "../data-source";
import { User } from "../entities/User";
import { PaginationService } from "../services/PaginationService";
import { userSchema } from "../validators/schemas";
import { validate } from "../validators/validate";

const repository = AppDataSource.getRepository(User);

export class UserController {
  // GET /users?page=1&perPage=10
  static async index(req: Request, res: Response) {
    const { page, perPage } = req.query;
    const outcome = await PaginationService.paginate(
      repository,
      { page: page as string, perPage: perPage as string },
      { relations: ["situation"] }
    );

    if (!outcome.valid) {
      return res.status(400).json({ message: outcome.error });
    }

    return res.json(outcome.result);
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
    const result = await validate(userSchema, req.body);

    if (!result.valid) {
      return res.status(400).json({ message: "Dados inválidos.", errors: result.errors });
    }

    const duplicate = await repository.findOneBy({ email: result.data.email });
    if (duplicate) {
      return res.status(409).json({ message: "Já existe um usuário com esse e-mail." });
    }

    const user = repository.create(result.data);
    await repository.save(user);

    return res.status(201).json(user);
  }

  // PUT /users/:id
  static async update(req: Request, res: Response) {
    const { id } = req.params;

    const user = await repository.findOneBy({ id: Number(id) });
    if (!user) {
      return res.status(404).json({ message: "Usuário não encontrado." });
    }

    const result = await validate(userSchema, {
      name: req.body.name ?? user.name,
      email: req.body.email ?? user.email,
      situationId: req.body.situationId ?? user.situationId,
    });

    if (!result.valid) {
      return res.status(400).json({ message: "Dados inválidos.", errors: result.errors });
    }

    const duplicate = await repository.findOne({
      where: { email: result.data.email, id: Not(user.id) },
    });
    if (duplicate) {
      return res.status(409).json({ message: "Já existe um usuário com esse e-mail." });
    }

    user.name = result.data.name;
    user.email = result.data.email;
    user.situationId = result.data.situationId;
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
