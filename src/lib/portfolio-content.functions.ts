import { createServerFn } from "@tanstack/react-start";
import { createPublicClient, fallbackPortfolioContent, readPortfolio } from "./portfolio-content.server";
import { withOwnerSpelling } from "./portfolio-content";
import { completeContent } from "./portfolio-complete";

export const getPublicPortfolio = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return completeContent(withOwnerSpelling(await readPortfolio(createPublicClient())));
  } catch (error) {
    console.error("Public portfolio read failed", error);
    return completeContent(fallbackPortfolioContent());
  }
});
