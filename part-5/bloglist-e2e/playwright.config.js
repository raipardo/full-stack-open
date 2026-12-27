const { defineConfig, devices } = require('@playwright/test')

// the tests empty the database, so they never use the normal servers
// (3003 and 5173), but start their own two with the test database
const backendUrl = 'http://localhost:3004'
const frontendUrl = 'http://localhost:5174'

module.exports = defineConfig({
  testDir: './tests',
  // the tests will share one database, so they run one after the other
  fullyParallel: false,
  workers: 1,
  // the report is only opened with "npm run test:report"
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: frontendUrl },
  webServer: [
    {
      command: 'node index.js',
      cwd: '../../part-4/bloglist',
      env: { NODE_ENV: 'test', PORT: '3004' },
      url: `${backendUrl}/api/blogs`,
      reuseExistingServer: false
    },
    {
      command: 'npm run dev -- --port 5174 --strictPort',
      cwd: '../bloglist-frontend',
      env: { BACKEND_URL: backendUrl },
      url: frontendUrl,
      reuseExistingServer: false
    }
  ],
  projects: [
    {
      name: 'chrome',
      // the Chrome that is already installed, so there is nothing to download
      use: { ...devices['Desktop Chrome'], channel: 'chrome' }
    }
  ]
})
