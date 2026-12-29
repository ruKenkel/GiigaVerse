import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:7100',
    viewport: { width: 1440, height: 1000 },
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: 'npm run start:dev --prefix server',
      url: 'http://localhost:3000/books',
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      command: 'npm run dev --prefix client',
      url: 'http://localhost:7100',
      reuseExistingServer: true,
      timeout: 120_000,
    },
  ],
});
