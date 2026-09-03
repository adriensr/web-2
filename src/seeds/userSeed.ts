import { AppDataSource } from "../data-source";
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

  for (const userData of users) {
    const exists = await repository.findOneBy({ email: userData.email });
    if (!exists) {
      await repository.save(
        repository.create({
          ...userData,
          situationId: activeSituation?.id,
        })
      );
    }
  }

  console.log("Seed de users executada.");
}
