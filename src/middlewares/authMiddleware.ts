import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

export interface AuthRequest extends Request {
  userId?: number;
}

// Rota restrita: exige o header "Authorization: Bearer <token>"
export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return res.status(401).json({ message: "Token não informado!" });
  }

  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Token mal formatado!" });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    console.error("A variável JWT_SECRET não está configurada no .env");
    return res.status(500).json({ message: "Erro de configuração do servidor." });
  }

  try {
    const payload = jwt.verify(token, secret) as JwtPayload;
    req.userId = Number(payload.id);
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Token inválido ou expirado!" });
  }
}
