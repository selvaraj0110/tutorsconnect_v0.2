import { defineConfig } from '@playwright/test'

const externalPreview = process.env.TUTORCONNECT_TEST_URL
const baseURL = externalPreview || 'http://127.0.0.1:4173/TutorConnect/'

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  workers: 2,
  timeout: 65000,
  reporter: 'line',
  use: {
    baseURL,
    actionTimeout: 8000,
    viewport: { width: 1440, height: 960 },
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
    launchOptions: {
      executablePath: process.env.TUTORCONNECT_CHROMIUM || undefined
    },
    screenshot: 'only-on-failure'
  },
  webServer: externalPreview ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --base /TutorConnect/',
    url: baseURL,
    reuseExistingServer: false
  }
})
