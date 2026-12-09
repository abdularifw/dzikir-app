export const appConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME ?? "Dzikir",
  version: process.env.NEXT_PUBLIC_APP_VERSION ?? "1.0.0",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
} as const;
