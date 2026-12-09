import { publicationsData } from './publications';

export const newsData = publicationsData.filter((item) => item.type === 'actualite');
