import { AppDataSource } from "../data-source";
import { Situation } from "../entities/Situation";

export async function seedSituations() {
  const repository = AppDataSource.getRepository(Situation);

  const situations = ["Ativo", "Inativo", "Pendente"];

  for (const nameSituation of situations) {
    const exists = await repository.findOneBy({ nameSituation });
    if (!exists) {
      await repository.save(repository.create({ nameSituation }));
    }
  }

  console.log("Seed de situations executada.");
}
