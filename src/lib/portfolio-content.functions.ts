import { createServerFn } from "@tanstack/react-start";
import { fallbackPortfolioContent, readPublishedPortfolio } from "./portfolio-content.server";
import { completeContent } from "./portfolio-complete";

export const getPublicPortfolio = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return await readPublishedPortfolio();
  } catch (error) {
    console.error("Public portfolio read failed", error);
    return completeContent(fallbackPortfolioContent());
  }
});
