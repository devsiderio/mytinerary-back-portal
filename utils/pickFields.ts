// Devuelve un objeto con solo los campos permitidos que vengan definidos en el origen.
export function pickFields<T extends object>(
  source: Record<string, unknown>,
  fields: readonly (keyof T & string)[]
): Partial<T> {
  const result: Partial<T> = {};
  for (const field of fields) {
    const value = source[field];
    if (value !== undefined) {
      (result as Record<string, unknown>)[field] = value;
    }
  }
  return result;
}
