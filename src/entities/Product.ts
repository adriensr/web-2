import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  BeforeInsert,
  BeforeUpdate,
} from "typeorm";
import slugify from "slugify";
import { ProductCategory } from "./ProductCategory";
import { ProductSituation } from "./ProductSituation";

@Entity("products")
export class Product {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 255 })
  name!: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  slug!: string;

  @Column({ type: "longtext", nullable: true })
  description!: string | null;

  // O MySQL devolve DECIMAL como texto; o transformer converte para número
  @Column({
    type: "decimal",
    precision: 10,
    scale: 2,
    nullable: true,
    transformer: {
      to: (value?: number | null) => value,
      from: (value?: string | null) => (value === null || value === undefined ? null : Number(value)),
    },
  })
  price!: number | null;

  @Column({ type: "int", nullable: true })
  productSituationId!: number;

  @Column({ type: "int", nullable: true })
  productCategoryId!: number;

  @ManyToOne(() => ProductSituation, (productSituation) => productSituation.products)
  @JoinColumn({ name: "productSituationId" })
  productSituation!: ProductSituation;

  @ManyToOne(() => ProductCategory, (productCategory) => productCategory.products)
  @JoinColumn({ name: "productCategoryId" })
  productCategory!: ProductCategory;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  // Converte o nome em slug automaticamente antes de salvar no banco
  @BeforeInsert()
  @BeforeUpdate()
  generateSlug() {
    if (this.name) {
      this.slug = slugify(this.name, { lower: true, strict: true });
    }
  }
}
