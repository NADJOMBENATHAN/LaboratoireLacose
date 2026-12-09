/**
 * Couche d'acces aux donnees publiques du site (actualites, publications, contact).
 *
 * Actualites et publications sont deux "vues" du meme modele Publication cote API
 * (champ `type` = "actualite" ou "publication"), donc elles passent toutes deux
 * par /publication avec un filtre de type.
 */
import * as publicationService from './publicationService';
import apiClient from './axiosConfig';
import { getErrorMessage } from '../utils/apiError';

function adaptPaginated(response) {
  const { publications, pagination } = response;
  return {
    items: publications,
    total: pagination.total,
    page: pagination.page,
    totalPages: pagination.totalPages,
  };
}

/* ---------- Actualites ---------- */
export async function getNews({ page = 1, limit = 3 } = {}) {
  const response = await publicationService.getPublications({ page, limit, type: 'actualite' });
  return adaptPaginated(response);
}

export async function getNewsById(id) {
  const item = await publicationService.getPublicationById(id);
  if (!item || item.type !== 'actualite') {
    throw new Error('Cette actualite est introuvable.');
  }
  return item;
}

/* ---------- Publications ---------- */
export async function getPublications({ page = 1, limit = 4 } = {}) {
  const response = await publicationService.getPublications({ page, limit, type: 'publication' });
  return adaptPaginated(response);
}

/* ---------- Contact ---------- */
export async function sendContactMessage(payload) {
  try {
    const response = await apiClient.post('/contact', payload);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error?.response?.data, "L'envoi de votre message a échoué."));
  }
}
