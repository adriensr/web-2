import * as yup from "yup";

export const situationSchema = yup.object({
  nameSituation: yup.string().trim().required("O campo nameSituation é obrigatório."),
});

export const userSchema = yup.object({
  name: yup.string().trim().required("O campo name é obrigatório."),
  email: yup.string().trim().email("O campo email deve ser um e-mail válido.").required("O campo email é obrigatório."),
  situationId: yup.number().integer().optional().nullable(),
});

export const productCategorySchema = yup.object({
  name: yup.string().trim().required("O campo name é obrigatório."),
});

export const productSituationSchema = yup.object({
  name: yup.string().trim().required("O campo name é obrigatório."),
});

export const productSchema = yup.object({
  name: yup.string().trim().required("O campo name é obrigatório."),
  productCategoryId: yup.number().integer().optional().nullable(),
  productSituationId: yup.number().integer().optional().nullable(),
});
