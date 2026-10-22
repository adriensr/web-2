# PROJETO P1 — API NodeJS/Express com TypeORM

API REST desenvolvida em **TypeScript**, **Express** e **TypeORM** (MySQL), seguindo o diagrama de banco de dados do projeto:

- `situations` → `users`
- `product_categories` → `products`
- `product_situations` → `products`

## Requisitos

- Node.js 22 ou superior — conferir a versão: `node -v`
- MySQL 8 ou superior — conferir a versão: `mysql --version`

## Como rodar o projeto

1. Clonar o repositório e instalar as dependências:

```
npm install
```

2. Duplicar o arquivo `.env.example` e renomear para `.env`, ajustando as credenciais do banco de dados.

3. Criar o banco de dados no MySQL:

```sql
CREATE DATABASE nodeapi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

4. Compilar o TypeScript:

```
npm run build
```

5. Rodar as migrations para criar as tabelas:

```
npm run migration:run
```

6. Rodar as seeds para popular o banco com dados de teste:

```
npm run seed
```

7. Iniciar o servidor:

```
npm start
```

Ou, em modo desenvolvimento (recompila e reinicia automaticamente):

```
npm run start:watch
```

A API sobe por padrão em `http://localhost:3333`.

## Estrutura do projeto

```
src/
├── entities/         # Models/Entities do TypeORM (situations, users, product_categories, product_situations, products)
├── migration/         # Migrations que criam as tabelas no banco
├── controllers/       # Controllers com o CRUD de cada entidade
├── services/          # Services (PaginationService)
├── routes/            # Rotas da API
├── seeds/             # Seeds para popular o banco com dados de teste
├── data-source.ts      # Configuração da conexão com o banco (TypeORM)
├── app.ts              # Configuração do Express (middlewares e rotas)
└── index.ts            # Ponto de entrada da aplicação
```

## Endpoints

Todos os recursos seguem o mesmo padrão de CRUD e aceitam paginação via query string (`?page=1&perPage=10`).

| Recurso            | Rota                     |
|---------------------|--------------------------|
| Situations          | `/situations`            |
| Users               | `/users`                 |
| Product Categories  | `/product-categories`    |
| Product Situations  | `/product-situations`    |
| Products            | `/products`              |

Cada recurso expõe:

- `GET /recurso` — lista paginada
- `GET /recurso/:id` — busca por id
- `POST /recurso` — criação
- `PUT /recurso/:id` — atualização
- `DELETE /recurso/:id` — remoção

## Autor

Adrien — [github.com/adriensr](https://github.com/adriensr)

   ## Testes no Postman

   A coleção com todos os testes da API está em `postman/web-2.postman_collection.json`.
   Para usar: Postman → **Import** → selecionar o arquivo → rodar a API (`npm start`) e executar a coleção (Run collection).