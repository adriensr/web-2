import { AppDataSource } from "../data-source";
import { Product } from "../entities/Product";
import { ProductCategory } from "../entities/ProductCategory";
import { ProductSituation } from "../entities/ProductSituation";

export async function seedProducts() {
  const repository = AppDataSource.getRepository(Product);
  const categoryRepository = AppDataSource.getRepository(ProductCategory);
  const situationRepository = AppDataSource.getRepository(ProductSituation);

  const category = await categoryRepository.findOneBy({ name: "Informática" });
  const situation = await situationRepository.findOneBy({ name: "Disponível" });

  const products = ["Notebook Dell", "Impressora HP", "Leitor Zebra"];

  for (const name of products) {
    const exists = await repository.findOneBy({ name });
    if (!exists) {
      await repository.save(
        repository.create({
          name,
          productCategoryId: category?.id,
          productSituationId: situation?.id,
        })
      );
    }
  }

  console.log("Seed de products executada.");
}
