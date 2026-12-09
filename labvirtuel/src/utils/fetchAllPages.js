/**
 * Récupère toutes les pages d'une ressource paginée de l'API.
 *
 * @param {(page: number, limit: number) => Promise<{items: any[], totalPages: number}>} fetchPage
 *   Fonction qui récupère une page donnée et renvoie ses éléments + le nombre total de pages.
 * @param {number} limit Taille de page (utilise le maximum autorisé par l'API : 100).
 * @returns {Promise<any[]>} Tous les éléments, toutes pages confondues.
 */
export async function fetchAllPages(fetchPage, limit = 100) {
  const premierePage = await fetchPage(1, limit);
  let items = [...premierePage.items];
  const totalPages = premierePage.totalPages ?? 1;

  for (let page = 2; page <= totalPages; page += 1) {
    const suite = await fetchPage(page, limit);
    items = items.concat(suite.items);
  }

  return items;
}
