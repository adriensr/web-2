import * as yup from "yup";

export async function validate(
  schema: yup.ObjectSchema<any>,
  data: unknown
): Promise<{ valid: true; data: any } | { valid: false; errors: string[] }> {
  try {
    const validated = await schema.validate(data, { abortEarly: false, stripUnknown: true });
    return { valid: true, data: validated };
  } catch (error) {
    if (error instanceof yup.ValidationError) {
      return { valid: false, errors: error.errors };
    }
    throw error;
  }
}
