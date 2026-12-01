import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import { AppDataSource } from "../data-source";
import { User } from "../entities/User";
import { sanitizeUser } from "../utils/sanitizeUser";

// Erro de autenticação: a mensagem pode ser mostrada ao cliente
export class AuthError extends Error {}

export class AuthService {
  private userRepository = AppDataSource.getRepository(User);

  async login(email: string, password: string) {
    // A senha não vem nas consultas por padrão (select: false), por isso o addSelect
    const user = await this.userRepository
      .createQueryBuilder("user")
      .addSelect("user.password")
      .where("user.email = :email", { email })
      .getOne();

    if (!user || !user.password) {
      throw new AuthError("Usuário ou senha incorretos!");
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      throw new AuthError("Usuário ou senha incorretos!");
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("A variável JWT_SECRET não está configurada no .env");
    }

    const token = jwt.sign({ id: user.id }, secret, {
      expiresIn: (process.env.JWT_EXPIRES_IN || "7d") as SignOptions["expiresIn"],
    });

    return { user: sanitizeUser(user), token };
  }
}
