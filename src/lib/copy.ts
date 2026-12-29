export type Lang = "fr" | "en";
export type Copy = { fr: string; en: string };
export const c = (fr: string, en: string): Copy => ({ fr, en });
