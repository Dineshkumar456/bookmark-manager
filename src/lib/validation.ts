export function parseId(value: string, fieldName: string): number {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    throw new Error(`${fieldName} must be a valid positive integer`);
  }

  return id;
}
