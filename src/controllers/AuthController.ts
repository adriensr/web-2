import { Request, Response } from "express";
import { AuthError, AuthService } from "../services/AuthService";

export class AuthController {
  // POST /login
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
}
