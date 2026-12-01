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

  const products = [
    { name: "Notebook Dell", description: "Notebook Dell Inspiron 15 com 16GB de RAM e SSD de 512GB.", price: 4299.9 },
    { name: "Impressora HP", description: "Impressora multifuncional HP LaserJet com Wi-Fi.", price: 1899 },
    { name: "Leitor Zebra", description: "Leitor de código de barras Zebra com cabo USB.", price: 649.5 },
  ];

  for (const productData of products) {
    const exists = await repository.findOneBy({ name: productData.name });

    if (!exists) {
      // O slug é gerado automaticamente ao salvar
      await repository.save(
        repository.create({
          ...productData,
          productCategoryId: category?.id,
          productSituationId: situation?.id,
        })
      );
    } else if (!exists.slug) {
      // Produto criado antes das colunas slug, description e price
      exists.description = productData.description;
      exists.price = productData.price;
      await repository.save(exists);
    }
  }

  console.log("Seed de products executada.");
}
