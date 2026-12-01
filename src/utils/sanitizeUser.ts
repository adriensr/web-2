import { User } from "../entities/User";

// Remove os campos sensíveis antes de devolver o usuário na resposta da API
export function sanitizeUser(user: User) {
  const { password, recoverPassword, ...safeUser } = user;
  return safeUser;
}
