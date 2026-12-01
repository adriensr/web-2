import { Request, Response } from "express";
import { AppDataSource } from "../data-source";

export class TestConnectionController {
  // GET /test-connection
  static async index(_req: Request, res: Response) {
    try {
      await AppDataSource.query("SELECT 1");
      return res.json({
        message: "API funcionando e conectada ao banco de dados!",
        database: "conectado",
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        message: "API funcionando, mas sem conexão com o banco de dados.",
        database: "desconectado",
      });
    }
  }
}
