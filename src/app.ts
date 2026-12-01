import "dotenv/config";
import "reflect-metadata";
import express from "express";
import cors from "cors";
import routes from "./routes";

const app = express();

// Permite requisições externas (outras origens, ex.: um front-end em outra porta)
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());
app.use(routes);

export default app;
