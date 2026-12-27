const { test, expect, beforeEach, describe } = require('@playwright/test')

// only exists in the test database
const testUser = {
  username: 'mluukkai',
  name: 'Matti Luukkainen',
  password: 'sekret'
}

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    // the normal backend has no reset, so there the tests stop right here
    const reset = await request.post('/api/testing/reset')
    expect(reset.status()).toBe(204)

    const created = await request.post('/api/users', { data: testUser })
    expect(created.status()).toBe(201)

    await page.goto('/')
  })

  test('Login form is shown', async ({ page }) => {
    await expect(page.getByText('log in to application')).toBeVisible()
    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await page.getByLabel('username').fill(testUser.username)
      await page.getByLabel('password').fill(testUser.password)
      await page.getByRole('button', { name: 'login' }).click()

      await expect(page.getByText('Matti Luukkainen logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await page.getByLabel('username').fill(testUser.username)
      await page.getByLabel('password').fill('wrong')
      await page.getByRole('button', { name: 'login' }).click()

      const error = page.locator('.error')
      await expect(error).toContainText('wrong username or password')
      await expect(error).toHaveCSS('color', 'rgb(255, 0, 0)')
      await expect(page.getByText('Matti Luukkainen logged in')).not.toBeVisible()
    })
  })
})
