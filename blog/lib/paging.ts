// Pages of a result list. A page past the end keeps its number and gets no items, so a client
// paging until an empty list stops; totalPages says how many pages there really are.
export function paginate<T>(list: T[], page: number, limit: number): { items: T[]; totalPages: number; page: number } {
  const totalPages = Math.max(1, Math.ceil(list.length / limit));
  const safePage = Number.isInteger(page) && page > 0 ? page : 1;
  const start = (safePage - 1) * limit;
  return { items: list.slice(start, start + limit), totalPages, page: safePage };
}
