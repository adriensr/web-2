import * as yup from "yup";

export const situationSchema = yup.object({
  nameSituation: yup.string().trim().required("O campo nameSituation é obrigatório.").min(3, "O campo nameSituation deve ter no mínimo 3 caracteres."),
});

export const userSchema = yup.object({
  name: yup.string().trim().required("O campo name é obrigatório.").min(3, "O campo name deve ter no mínimo 3 caracteres."),
  email: yup.string().trim().email("O campo email deve ser um e-mail válido.").required("O campo email é obrigatório."),
  situationId: yup.number().integer().optional().nullable(),
  password: yup.string().min(6, "O campo password deve ter no mínimo 6 caracteres.").optional(),
});

// Na criação do usuário a senha é obrigatória
export const userCreateSchema = userSchema.shape({
  password: yup
    .string()
    .required("O campo password é obrigatório.")
    .min(6, "O campo password deve ter no mínimo 6 caracteres."),
});

export const productCategorySchema = yup.object({
  name: yup.string().trim().required("O campo name é obrigatório.").min(3, "O campo name deve ter no mínimo 3 caracteres."),
});

export const productSituationSchema = yup.object({
  name: yup.string().trim().required("O campo name é obrigatório.").min(3, "O campo name deve ter no mínimo 3 caracteres."),
});

export const productSchema = yup.object({
  name: yup.string().trim().required("O campo name é obrigatório.").min(3, "O campo name deve ter no mínimo 3 caracteres."),
  description: yup.string().optional().nullable(),
  price: yup.number().typeError("O campo price deve ser um número.").min(0, "O campo price não pode ser negativo.").optional().nullable(),
  productCategoryId: yup.number().integer().optional().nullable(),
  productSituationId: yup.number().integer().optional().nullable(),
});

const emailField = yup
  .string()
  .trim()
  .email("O campo email deve ser um e-mail válido.")
  .required("O campo email é obrigatório.");

// Recuperar senha (Aulas 19 e 20)
export const recoverPasswordSchema = yup.object({
  email: emailField,
  urlRecoverPassword: yup
    .string()
    .trim()
    // aceita também endereços locais (ex.: http://localhost:3000/nova-senha)
    .matches(/^https?:\/\/[^\s]+$/, "O campo urlRecoverPassword deve ser uma URL válida (http ou https).")
    .required("O campo urlRecoverPassword é obrigatório."),
});

// Validar a chave de recuperação e atualizar a senha (Aula 21)
export const validateRecoverPasswordSchema = yup.object({
  email: emailField,
  key: yup.string().trim().required("O campo key é obrigatório."),
});

export const updatePasswordSchema = validateRecoverPasswordSchema.shape({
  password: yup
    .string()
    .required("O campo password é obrigatório.")
    .min(6, "O campo password deve ter no mínimo 6 caracteres."),
});
