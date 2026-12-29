import { queryOptions } from "@tanstack/react-query";
import { getAdminPortfolio } from "./admin.functions";

export const adminQueryOptions = () =>
  queryOptions({
    queryKey: ["portfolio", "admin"],
    queryFn: () => getAdminPortfolio(),
    staleTime: 30_000,
  });
