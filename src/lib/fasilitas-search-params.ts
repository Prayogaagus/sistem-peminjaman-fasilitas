export function fasilitasHref(pathname: string, current: string, updates: Record<string, string | null>, resetPage = true) {
  const params = new URLSearchParams(current);
  for (const [key, value] of Object.entries(updates)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  if (resetPage) params.set("hal", "1");
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
