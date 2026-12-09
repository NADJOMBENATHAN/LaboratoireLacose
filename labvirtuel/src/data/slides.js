import { img, IMAGES } from './images';

export const slides = [
  {
    id: 'slide-1',
    image: img(IMAGES.scientist, 1920),
    imageAlt: 'Chercheuse manipulant des eprouvettes en laboratoire',
    title: 'Des questions ambitieuses, une recherche rigoureuse',
    description:
      "Le laboratoire rassemble ses equipes autour de solutions scientifiques utiles, durables et ouvertes aux collaborations.",
    cta: { label: 'En savoir plus', target: 'laboratoire' },
  },
  {
    id: 'slide-2',
    image: img(IMAGES.labBench, 1920),
    imageAlt: 'Paillasse de laboratoire equipee de materiel scientifique',
    title: 'Des travaux accessibles et valorises',
    description:
      'Consultez les resultats recents du laboratoire et suivez les contributions scientifiques de nos equipes.',
    cta: { label: 'Voir les publications', target: 'publications' },
  },
  {
    id: 'slide-3',
    image: img(IMAGES.energy, 1920),
    imageAlt: 'Parc eolien et panneaux solaires au coucher du soleil',
    title: 'Une expertise tournee vers les enjeux contemporains',
    description:
      "Sante, environnement, energie et donnees : nos axes de travail repondent aux besoins de la societe.",
    cta: { label: 'En savoir plus', target: 'actualites' },
  },
];
