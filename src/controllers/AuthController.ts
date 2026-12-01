import crypto from "crypto";
import bcrypt from "bcryptjs";
import { Request, Response } from "express";
import { AppDataSource } from "../data-source";
import { User } from "../entities/User";
import { Situation } from "../entities/Situation";
import { AuthError, AuthService } from "../services/AuthService";
import { MailService } from "../services/MailService";
import { AuthRequest } from "../middlewares/authMiddleware";
import { sanitizeUser } from "../utils/sanitizeUser";
import {
  recoverPasswordSchema,
  updatePasswordSchema,
  userCreateSchema,
  validateRecoverPasswordSchema,
} from "../validators/schemas";
import { validate } from "../validators/validate";

const userRepository = AppDataSource.getRepository(User);

export class AuthController {
  // POST /login (Aulas 17 e 18)
  static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Email e senha são obrigatórios!" });
      }

      const authService = new AuthService();
      const { user, token } = await authService.login(email, password);

      return res.status(200).json({
        message: "Login realizado com sucesso!",
        user,
        token,
      });
    } catch (error) {
      if (error instanceof AuthError) {
        return res.status(401).json({ message: error.message });
      }

      console.error(error);
      return res.status(500).json({ message: "Erro ao realizar o login!" });
    }
  }

  // POST /new-user - rota pública para cadastrar um novo usuário (Aula 22)
  static async register(req: Request, res: Response) {
    try {
      const result = await validate(userCreateSchema, req.body);

      if (!result.valid) {
        return res.status(400).json({ message: "Dados inválidos.", errors: result.errors });
      }

      const duplicate = await userRepository.findOneBy({ email: result.data.email });
      if (duplicate) {
        return res.status(409).json({ message: "Já existe um usuário com esse e-mail." });
      }

      // Se nenhuma situação for informada, o novo usuário entra como "Ativo"
      let situationId = result.data.situationId;
      if (!situationId) {
        const activeSituation = await AppDataSource.getRepository(Situation).findOneBy({
          nameSituation: "Ativo",
        });
        situationId = activeSituation?.id ?? null;
      }

      const { password, ...userData } = result.data;
      const newUser: Partial<User> = {
        ...userData,
        situationId,
        password: await bcrypt.hash(password, 8),
      };
      const user = userRepository.create(newUser);
      await userRepository.save(user);

      return res.status(201).json({
        message: "Usuário cadastrado com sucesso!",
        user: sanitizeUser(user),
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erro ao cadastrar o usuário!" });
    }
  }

  // GET /validate-token - rota restrita que confirma se o token ainda é válido (Aula 22)
  static async validateToken(req: AuthRequest, res: Response) {
    try {
      const user = await userRepository.findOneBy({ id: req.userId });

      if (!user) {
        return res.status(401).json({ message: "Usuário do token não encontrado!" });
      }

      return res.status(200).json({ message: "Token válido!", user: sanitizeUser(user) });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erro ao validar o token!" });
    }
  }

  // POST /recover-password - gera a chave de recuperação e envia o e-mail (Aulas 19 e 20)
  static async recoverPassword(req: Request, res: Response) {
    try {
      const result = await validate(recoverPasswordSchema, req.body);

      if (!result.valid) {
        return res.status(400).json({ message: "Dados inválidos.", errors: result.errors });
      }

      const { email, urlRecoverPassword } = result.data;

      const user = await userRepository.findOneBy({ email });
      if (!user) {
        return res.status(404).json({ message: "Usuário não encontrado!" });
      }

      // Gera uma chave segura de 64 caracteres
      user.recoverPassword = crypto.randomBytes(32).toString("hex");
      await userRepository.save(user);

      const link = `${urlRecoverPassword}?email=${encodeURIComponent(email)}&key=${user.recoverPassword}`;
      await MailService.sendRecoverPassword(user.name, email, link);

      return res.status(200).json({
        message: "Enviado e-mail com as instruções para recuperar a senha!",
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erro ao recuperar a senha do usuário!" });
    }
  }

  // POST /validate-recover-password - confere se a chave recebida por e-mail é válida (Aula 21)
  static async validateRecoverPassword(req: Request, res: Response) {
    try {
      const result = await validate(validateRecoverPasswordSchema, req.body);

      if (!result.valid) {
        return res.status(400).json({ message: "Dados inválidos.", errors: result.errors });
      }

      const user = await userRepository.findOneBy({
        email: result.data.email,
        recoverPassword: result.data.key,
      });

      if (!user) {
        return res.status(400).json({ message: "Chave de recuperação inválida!" });
      }

      return res.status(200).json({ message: "Chave de recuperação válida!" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erro ao validar a chave de recuperação!" });
    }
  }

  // POST /update-password - atualiza a senha usando a chave de recuperação (Aula 21)
  static async updatePassword(req: Request, res: Response) {
    try {
      const result = await validate(updatePasswordSchema, req.body);

      if (!result.valid) {
        return res.status(400).json({ message: "Dados inválidos.", errors: result.errors });
      }

      const user = await userRepository.findOneBy({
        email: result.data.email,
        recoverPassword: result.data.key,
      });

      if (!user) {
        return res.status(400).json({ message: "Chave de recuperação inválida!" });
      }

      user.password = await bcrypt.hash(result.data.password, 8);
      // A chave só pode ser usada uma vez
      user.recoverPassword = null;
      await userRepository.save(user);

      return res.status(200).json({ message: "Senha atualizada com sucesso!" });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Erro ao atualizar a senha!" });
    }
  }
}
