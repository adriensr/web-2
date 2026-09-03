import "reflect-metadata";
import { AppDataSource } from "../data-source";
import { seedSituations } from "./situationSeed";
import { seedUsers } from "./userSeed";
import { seedProductCategories } from "./productCategorySeed";
import { seedProductSituations } from "./productSituationSeed";
import { seedProducts } from "./productSeed";

async function run() {
  await AppDataSource.initialize();

  // A ordem respeita as dependências entre tabelas (foreign keys)
  await seedSituations();
  await seedUsers();
  await seedProductCategories();
  await seedProductSituations();
  await seedProducts();

  console.log("Todas as seeds foram executadas com sucesso.");
  await AppDataSource.destroy();
}

run().catch((error) => {
  console.error("Erro ao executar as seeds:", error);
  process.exit(1);
});
