//Les information de footer
export const lab = {
  acronym: "LaCOSE",
  name: "Laboratoire Chimie Organique et Sciences de l'Environnement",
  tagline: "Comprendre, innover, transmettre.",
  description:
    "Laboratoire pluridisciplinaire de recherche universitaire, le LaCOSE développe des connaissances et des solutions dans les domaines de la Chimie",
  address: "Département de Chimie, Campus Nord – Université de Kara",
  phone: "+228 90 21 26 06 ",
  email: "lacoseuk@gmail.com",
  website: import.meta.env.VITE_LAB_WEBSITE_LABEL ?? "",
  websiteUrl: import.meta.env.VITE_LAB_URL ?? "",
  hours: "Du lundi au vendredi, de 8h00 à 17h00",
  foundedYear: 2004,
};

// Les menus
export const navLinks = [
  { id: "accueil", label: "Accueil" },
  { id: "publications", label: "Publications" },
  { id: "laboratoire", label: "Laboratoire" },
  { id: "contact", label: "Contact" },
];

export const footerLinks = [
  { id: "accueil", label: "Accueil" },
  { id: "laboratoire", label: "Laboratoire" },
  { id: "publications", label: "Publications" },
  { id: "actualites", label: "Actualités" },
  { id: "contact", label: "Contact" },
];

// Identifiants de toutes les sections de la page d'accueil (pour le suivi de section active)
export const sectionIds = [
  "accueil",
  "laboratoire",
  "actualites",
  "publications",
  "contact",
];

export const socials = [
  { label: "Facebook", icon: "fa-brands fa-facebook-f", href: "#" },
  { label: "LinkedIn", icon: "fa-brands fa-linkedin-in", href: "#" },
  { label: "X (Twitter)", icon: "fa-brands fa-x-twitter", href: "#" },
  { label: "YouTube", icon: "fa-brands fa-youtube", href: "#" },
];
