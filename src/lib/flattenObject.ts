
export function flattenObject(obj: Record<string, unknown>, skipEmpty = false): Record<string, unknown> {
  const flattened: Record<string, unknown> = {};
  Object.entries(obj).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      // keep arrays as-is
      if (!skipEmpty || value.length > 0) flattened[key] = value;
    } else if (typeof value === 'object' && value !== null && !(value instanceof Blob)) {
      Object.assign(flattened, flattenObject(value as Record<string, unknown>, skipEmpty));
    } else if (!skipEmpty || (value !== null && value !== undefined && value !== '')) {
      flattened[key] = value;
    }
  });
  return flattened;
}
