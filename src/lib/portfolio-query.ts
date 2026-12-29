import { queryOptions } from "@tanstack/react-query";
import { getPublicPortfolio } from "./portfolio-content.functions";

export const portfolioQueryOptions = () =>
  queryOptions({
    queryKey: ["portfolio", "public"],
    queryFn: () => getPublicPortfolio(),
    staleTime: 60_000,
  });
