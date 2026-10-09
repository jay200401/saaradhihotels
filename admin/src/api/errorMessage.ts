export function errorMessage(err: unknown, fallback = 'Request failed. Please try again.'): string {
  const anyErr = err as any;
  return (
    anyErr?.response?.data?.error?.message ??
    anyErr?.response?.data?.message ??
    anyErr?.message ??
    fallback
  );
}
