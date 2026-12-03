import { defineConfig } from "typed-openapi";

export default defineConfig({
  output: "./src/api/generated/client.ts",

  runtime: "zod",
  validation: "strict",
  validateSide: "both",
  defaultFetcher: {
    clientPath: "./client.ts",
    envApiBaseUrl: "VITE_API_URL",
    fetcherName: "fetchApi",
    apiName: "api",
  },
  format: true,
});
