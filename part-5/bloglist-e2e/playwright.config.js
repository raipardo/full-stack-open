const { defineConfig, devices } = require('@playwright/test')

module.exports = defineConfig({
  testDir: './tests',
  // the tests will share one database, so they run one after the other
  fullyParallel: false,
  workers: 1,
  // the report is only opened with "npm run test:report"
  reporter: [['list'], ['html', { open: 'never' }]],
  projects: [
    {
      name: 'chrome',
      // the Chrome that is already installed, so there is nothing to download
      use: { ...devices['Desktop Chrome'], channel: 'chrome' }
    }
  ]
})
