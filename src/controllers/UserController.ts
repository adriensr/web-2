import { Request, Response } from "express";
import { FindOptionsSelect, Not } from "typeorm";
import { AppDataSource } from "../data-source";
import { User } from "../entities/User";
import { PaginationService } from "../services/PaginationService";
import bcrypt from "bcryptjs";
import { userCreateSchema, userSchema } from "../validators/schemas";
import { sanitizeUser } from "../utils/sanitizeUser";
import { validate } from "../validators/validate";

const repository = AppDataSource.getRepository(User);

// Aula 23 - recupera dados de duas tabelas (users + situations), só com os campos necessários
const userSelect: FindOptionsSelect<User> = {
  id: true,
  name: true,
  email: true,
  situationId: true,
  createdAt: true,
  updatedAt: true,
  situation: { id: true, nameSituation: true },
};

export class UserController {
  // GET /users?page=1&perPage=10
  static async index(req: Request, res: Response) {
    const { page, perPage } = req.query;
    const outcome = await PaginationService.paginate(
      repository,
      { page: page as string, perPage: perPage as string },
      { select: userSelect, relations: { situation: true }, order: { id: "ASC" } }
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
      select: userSelect,
      relations: { situation: true },
    });

    if (!user) {
      return res.status(404).json({ message: "Usuário não encontrado." });
    }

    return res.json(user);
  }

  // POST /users
  static async store(req: Request, res: Response) {
    const result = await validate(userCreateSchema, req.body);

    if (!result.valid) {
      return res.status(400).json({ message: "Dados inválidos.", errors: result.errors });
    }

    const duplicate = await repository.findOneBy({ email: result.data.email });
    if (duplicate) {
      return res.status(409).json({ message: "Já existe um usuário com esse e-mail." });
    }

    // Criptografa a senha antes de salvar no banco (Aula 16)
    const { password, ...userData } = result.data;
    const newUser: Partial<User> = {
      ...userData,
      password: await bcrypt.hash(password, 8),
    };
    const user = repository.create(newUser);
    await repository.save(user);

    return res.status(201).json(sanitizeUser(user));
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
      password: req.body.password,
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
    if (result.data.password) {
      user.password = await bcrypt.hash(result.data.password, 8);
    }
    await repository.save(user);

    return res.json(sanitizeUser(user));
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
