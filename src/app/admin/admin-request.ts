export async function adminRequest<T = unknown>(
  url: string,
  options: RequestInit,
  fallback: string,
): Promise<T> {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => null);

  if (response.status === 401 || response.status === 403) {
    throw new Error("Your admin session expired. Sign in again and retry.");
  }
  if (response.status === 413) {
    throw new Error("The image is too large. The limit is 5 MB per file.");
  }
  if (!response.ok || !data) {
    throw new Error(typeof data?.error === "string" ? data.error : fallback);
  }
  return data as T;
}
