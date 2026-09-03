import { AppDataSource } from "../data-source";
import { ProductCategory } from "../entities/ProductCategory";

export async function seedProductCategories() {
  const repository = AppDataSource.getRepository(ProductCategory);

  const categories = ["Eletrônicos", "Informática", "Periféricos"];

  for (const name of categories) {
    const exists = await repository.findOneBy({ name });
    if (!exists) {
      await repository.save(repository.create({ name }));
    }
  }

  console.log("Seed de product_categories executada.");
}
