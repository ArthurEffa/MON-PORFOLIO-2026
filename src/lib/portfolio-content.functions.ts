import { createServerFn } from "@tanstack/react-start";
import { createPublicClient, fallbackPortfolioContent, readPortfolio } from "./portfolio-content.server";
import { withOwnerSpelling } from "./portfolio-content";

export const getPublicPortfolio = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return withOwnerSpelling(await readPortfolio(createPublicClient()));
  } catch (error) {
    console.error("Public portfolio read failed", error);
    return fallbackPortfolioContent();
  }
});
