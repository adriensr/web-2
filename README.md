# PROJETO P1 — API NodeJS/Express com TypeORM

API REST em **TypeScript**, **Express** e **TypeORM** (MySQL), seguindo o diagrama de banco de dados do projeto:

- `situations` → `users`
- `product_categories` → `products`
- `product_situations` → `products`

## Requisitos

- Node.js 22 ou superior — conferir a versão: `node -v`
- MySQL 8 ou superior — conferir a versão: `mysql --version`

## Como rodar o projeto

1. Instalar as dependências:

```
npm install
```

2. Duplicar o arquivo `.env.example`, renomear para `.env` e ajustar as credenciais do banco de dados e as demais variáveis.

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

Ou, em modo desenvolvimento (recompila e reinicia automaticamente): `npm run start:watch`.

A API sobe por padrão em `http://localhost:3333`.

## Estrutura do projeto

```
src/
├── entities/         # Entities do TypeORM
├── migration/        # Migrations que criam e alteram as tabelas
├── controllers/      # Controllers (CRUD e demais rotas)
├── middlewares/      # Middlewares (autenticação)
├── services/         # Services (PaginationService, AuthService, MailService)
├── validators/       # Schemas de validação (yup)
├── routes/           # Rotas da API
├── seeds/            # Seeds para popular o banco
├── data-source.ts    # Conexão com o banco (TypeORM)
├── app.ts            # Configuração do Express
└── index.ts          # Ponto de entrada
```

## Endpoints do CRUD

Todos os recursos seguem o mesmo padrão e aceitam paginação via query string (`?page=1&perPage=10`).

| Recurso            | Rota                  |
|--------------------|-----------------------|
| Situations         | `/situations`         |
| Users              | `/users`              |
| Product Categories | `/product-categories` |
| Product Situations | `/product-situations` |
| Products           | `/products`           |

Cada recurso expõe:

- `GET /recurso` — lista paginada
- `GET /recurso/:id` — busca por id
- `POST /recurso` — criação (validada com yup, retorna 409 se o registro já existir)
- `PUT /recurso/:id` — atualização
- `DELETE /recurso/:id` — remoção

## Rota de teste e CORS (Aula 13)

- `GET /test-connection`: confirma que a API está no ar e conectada ao banco de dados.
- O CORS está habilitado (`cors`), então a API aceita requisições externas. A origem pode ser restringida pela variável `CORS_ORIGIN` no `.env`.

## Alteração de tabela com migration (Aula 15)

As migrations `AddPasswordToUsers` e `AddRecoverPasswordToUsers` adicionam as colunas `password` e `recoverPassword` na tabela `users`. As duas colunas ficam ocultas nas consultas (`select: false`).

## Criptografia de senha e autenticação (Aulas 16 a 18)

- As senhas são criptografadas com `bcryptjs` antes de serem salvas e nunca aparecem nas respostas da API.
- `POST /login` (rota pública): recebe `email` e `password` e devolve os dados do usuário e um **token JWT**.
- Todas as demais rotas são **restritas** e exigem o header `Authorization: Bearer <token>`.
- Variáveis no `.env`: `JWT_SECRET` (chave usada para assinar o token) e `JWT_EXPIRES_IN` (validade, ex.: `7d`).
- Os usuários criados pela seed têm a senha `123456` (ex.: `maria.silva@example.com`).

## Recuperar senha, validar token e novo usuário (Aulas 19 a 22)

Rotas públicas:

- `POST /new-user`: cadastra um novo usuário (senha obrigatória; retorna 409 se o e-mail já existir).
- `POST /recover-password`: recebe `email` e `urlRecoverPassword`, gera uma chave de recuperação de 64 caracteres e envia um e-mail com o link `urlRecoverPassword?email=...&key=...`.
- `POST /validate-recover-password`: recebe `email` e `key` e confirma se a chave é válida.
- `POST /update-password`: recebe `email`, `key` e `password` e atualiza a senha. A chave só pode ser usada uma vez.

Rota restrita (precisa do token):

- `GET /validate-token`: confirma que o token é válido e devolve os dados do usuário.

O envio do e-mail usa `nodemailer` e é configurado pelas variáveis `MAIL_*` do `.env`. Sem `MAIL_HOST`, o e-mail não é enviado e o link aparece no console da API, o que serve para testar em ambiente local.

## Dados de duas tabelas (Aula 23)

As listagens e a busca por id de `users` (com `situations`) e de `products` (com `product_categories` e `product_situations`) recuperam os dados relacionados em uma única consulta, trazendo só os campos necessários.

## Campos novos em products

`slug` (gerado automaticamente a partir do nome), `description` e `price`, criados pelas migrations `AddSlugToProducts` e `AddDescriptionAndPriceToProducts`.

## Testes no Postman

A coleção com todos os testes da API está em `postman/web-2.postman_collection.json`.
Para usar: Postman → **Import** → selecionar o arquivo → rodar a API (`npm start`) e executar a coleção (Run collection).

## Autor

Adrien — [github.com/adriensr](https://github.com/adriensr)
