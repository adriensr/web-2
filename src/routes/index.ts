import { Router } from "express";
import { SituationController } from "../controllers/SituationController";
import { UserController } from "../controllers/UserController";
import { ProductCategoryController } from "../controllers/ProductCategoryController";
import { ProductSituationController } from "../controllers/ProductSituationController";
import { ProductController } from "../controllers/ProductController";
import { TestConnectionController } from "../controllers/TestConnectionController";
import { AuthController } from "../controllers/AuthController";
import { authMiddleware } from "../middlewares/authMiddleware";

const router = Router();

// Rota de teste (Aula 13)
router.get("/test-connection", TestConnectionController.index);

// Rotas públicas: login, novo usuário e recuperação de senha (Aulas 17 e 19 a 22)
router.post("/login", AuthController.login);
router.post("/new-user", AuthController.register);
router.post("/recover-password", AuthController.recoverPassword);
router.post("/validate-recover-password", AuthController.validateRecoverPassword);
router.post("/update-password", AuthController.updatePassword);

// A partir daqui todas as rotas exigem token (Aula 18)
router.use(authMiddleware);

// Valida o token enviado (Aula 22)
router.get("/validate-token", AuthController.validateToken);

// Situations
router.get("/situations", SituationController.index);
router.get("/situations/:id", SituationController.show);
router.post("/situations", SituationController.store);
router.put("/situations/:id", SituationController.update);
router.delete("/situations/:id", SituationController.destroy);

// Users
router.get("/users", UserController.index);
router.get("/users/:id", UserController.show);
router.post("/users", UserController.store);
router.put("/users/:id", UserController.update);
router.delete("/users/:id", UserController.destroy);

// Product Categories
router.get("/product-categories", ProductCategoryController.index);
router.get("/product-categories/:id", ProductCategoryController.show);
router.post("/product-categories", ProductCategoryController.store);
router.put("/product-categories/:id", ProductCategoryController.update);
router.delete("/product-categories/:id", ProductCategoryController.destroy);

// Product Situations
router.get("/product-situations", ProductSituationController.index);
router.get("/product-situations/:id", ProductSituationController.show);
router.post("/product-situations", ProductSituationController.store);
router.put("/product-situations/:id", ProductSituationController.update);
router.delete("/product-situations/:id", ProductSituationController.destroy);

// Products
router.get("/products", ProductController.index);
router.get("/products/:id", ProductController.show);
router.post("/products", ProductController.store);
router.put("/products/:id", ProductController.update);
router.delete("/products/:id", ProductController.destroy);

export default router;
