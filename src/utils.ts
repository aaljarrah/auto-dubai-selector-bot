export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function isDubaiLabel(label?: string | null): boolean {
  if (!label) return false;
  // Only treat explicit Dubai labels (e.g., "dubai4014") as Dubai
  return /dubai/i.test(label);
}

export function isDXBLabel(label?: string | null): boolean {
  if (!label) return false;
  return /dxb/i.test(label);
}

export function formatError(err: unknown): string {
  if (err instanceof Error) return `${err.name}: ${err.message}`;
  return String(err);
}


