const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith } = require('./helper')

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
      await loginWith(page, testUser.username, testUser.password)

      await expect(page.getByText('Matti Luukkainen logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(page, testUser.username, 'wrong')

      const error = page.locator('.error')
      await expect(error).toContainText('wrong username or password')
      await expect(error).toHaveCSS('color', 'rgb(255, 0, 0)')
      await expect(page.getByText('Matti Luukkainen logged in')).not.toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, testUser.username, testUser.password)
    })

    test('a new blog can be created', async ({ page }) => {
      await page.getByRole('button', { name: 'create new blog' }).click()
      await page.getByLabel('title:').fill('On let vs const')
      await page.getByLabel('author:').fill('Dan Abramov')
      await page.getByLabel('url:').fill('https://overreacted.io/on-let-vs-const/')
      await page.getByRole('button', { name: 'create', exact: true }).click()

      // the green message has the title too, so we look only in the list
      const blogs = page.locator('.blog')
      await expect(blogs).toHaveCount(1)
      await expect(blogs).toContainText('On let vs const Dan Abramov')

      // after a reload the page only shows what the backend has saved
      await page.reload()
      await expect(blogs).toContainText('On let vs const Dan Abramov')
    })
  })
})
