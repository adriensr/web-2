import { AppDataSource } from "../data-source";
import { ProductSituation } from "../entities/ProductSituation";

export async function seedProductSituations() {
  const repository = AppDataSource.getRepository(ProductSituation);

  const situations = ["Disponível", "Fora de estoque", "Descontinuado"];

  for (const name of situations) {
    const exists = await repository.findOneBy({ name });
    if (!exists) {
      await repository.save(repository.create({ name }));
    }
  }

  console.log("Seed de product_situations executada.");
}
