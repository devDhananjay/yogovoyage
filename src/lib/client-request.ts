export async function requestChange(url: string, options: RequestInit, fallback: string) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(typeof data?.error === "string" ? data.error : fallback);
  }
  return response;
}
