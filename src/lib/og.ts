export type OgSection = 'blog' | 'reading' | 'software' | 'publications';

export const ogCardPath = (section: OgSection, id: string): string => `/og/${section}/${id}.jpg`;
