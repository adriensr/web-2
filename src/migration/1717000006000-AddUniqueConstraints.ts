import { MigrationInterface, QueryRunner, TableIndex } from "typeorm";

// Impede registros duplicados direto no banco (Aula 12 - Validando Duplicidade de Registros)
export class AddUniqueConstraints1717000006000 implements MigrationInterface {
  private readonly uniques = [
    { table: "situations", column: "nameSituation", name: "UQ_situations_nameSituation" },
    { table: "users", column: "email", name: "UQ_users_email" },
    { table: "product_categories", column: "name", name: "UQ_product_categories_name" },
    { table: "product_situations", column: "name", name: "UQ_product_situations_name" },
  ];

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const u of this.uniques) {
      await queryRunner.createIndex(
        u.table,
        new TableIndex({ name: u.name, columnNames: [u.column], isUnique: true })
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    for (const u of this.uniques) {
      await queryRunner.dropIndex(u.table, u.name);
    }
  }
}
