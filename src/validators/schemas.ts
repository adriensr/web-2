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
  productCategoryId: yup.number().integer().optional().nullable(),
  productSituationId: yup.number().integer().optional().nullable(),
});
