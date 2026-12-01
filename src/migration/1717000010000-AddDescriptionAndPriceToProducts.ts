import { MigrationInterface, QueryRunner, TableColumn } from "typeorm";

export class AddDescriptionAndPriceToProducts1717000010000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumns("products", [
      new TableColumn({
        name: "description",
        type: "longtext",
        isNullable: true,
      }),
      new TableColumn({
        name: "price",
        type: "decimal",
        precision: 10,
        scale: 2,
        isNullable: true,
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn("products", "price");
    await queryRunner.dropColumn("products", "description");
  }
}
