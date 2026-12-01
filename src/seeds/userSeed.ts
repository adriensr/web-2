import { AppDataSource } from "../data-source";
import bcrypt from "bcryptjs";
import { User } from "../entities/User";
import { Situation } from "../entities/Situation";

export async function seedUsers() {
  const repository = AppDataSource.getRepository(User);
  const situationRepository = AppDataSource.getRepository(Situation);

  const activeSituation = await situationRepository.findOneBy({ nameSituation: "Ativo" });

  const users = [
    { name: "Adrien Valério", email: "adrienvalerio2022@gmail.com" },
    { name: "Maria Silva", email: "maria.silva@example.com" },
    { name: "João Souza", email: "joao.souza@example.com" },
  ];

  // Senha padrão dos usuários de teste: 123456
  const passwordHash = await bcrypt.hash("123456", 8);

  for (const userData of users) {
    const exists = await repository
      .createQueryBuilder("user")
      .addSelect("user.password")
      .where("user.email = :email", { email: userData.email })
      .getOne();

    if (!exists) {
      await repository.save(
        repository.create({
          ...userData,
          situationId: activeSituation?.id,
          password: passwordHash,
        })
      );
    } else if (!exists.password) {
      await repository.update(exists.id, { password: passwordHash });
    }
  }

  console.log("Seed de users executada.");
}
