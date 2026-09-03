import "reflect-metadata";
import { DataSource } from "typeorm";
import dotenv from "dotenv";

import { Situation } from "./entities/Situation";
import { User } from "./entities/User";
import { ProductCategory } from "./entities/ProductCategory";
import { ProductSituation } from "./entities/ProductSituation";
import { Product } from "./entities/Product";

dotenv.config();

export const AppDataSource = new DataSource({
  type: "mysql",
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  username: process.env.DB_USERNAME || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_DATABASE || "nodeapi",
  synchronize: false,
  logging: false,
  entities: [Situation, User, ProductCategory, ProductSituation, Product],
  migrations: ["dist/migration/*.js"],
  subscribers: [],
});
