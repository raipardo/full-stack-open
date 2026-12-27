const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith, createBlog } = require('./helper')

// only exists in the test database
const testUser = {
  username: 'mluukkai',
  name: 'Matti Luukkainen',
  password: 'sekret'
}

const otherUser = {
  username: 'hellas',
  name: 'Arto Hellas',
  password: 'sekret'
}

const testBlog = {
  title: 'On let vs const',
  author: 'Dan Abramov',
  url: 'https://overreacted.io/on-let-vs-const/'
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
      await createBlog(page, testBlog)

      // the green message has the title too, so we look only in the list
      const blogs = page.locator('.blog')
      await expect(blogs).toHaveCount(1)
      await expect(blogs).toContainText('On let vs const Dan Abramov')

      // after a reload the page only shows what the backend has saved
      await page.reload()
      await expect(blogs).toContainText('On let vs const Dan Abramov')
    })

    describe('and a blog exists', () => {
      beforeEach(async ({ page }) => {
        await createBlog(page, testBlog)
      })

      test('the blog can be liked', async ({ page }) => {
        const blog = page.locator('.blog')
        await blog.getByRole('button', { name: 'view' }).click()
        await expect(blog).toContainText('likes 0')

        await blog.getByRole('button', { name: 'like' }).click()
        await expect(blog).toContainText('likes 1')

        // after a reload the page only shows what the backend has saved
        await page.reload()
        await blog.getByRole('button', { name: 'view' }).click()
        await expect(blog).toContainText('likes 1')
      })

      test('the user who added the blog can delete it', async ({ page, request }) => {
        const blog = page.locator('.blog')
        await blog.getByRole('button', { name: 'view' }).click()

        // without this, Playwright answers every dialog with Cancel
        let question
        page.once('dialog', dialog => {
          question = dialog.message()
          return dialog.accept()
        })
        await blog.getByRole('button', { name: 'remove' }).click()

        await expect(blog).toHaveCount(0)
        expect(question).toBe('Remove blog On let vs const by Dan Abramov')

        // the blog is gone from the database too, not only from the page
        const response = await request.get('/api/blogs')
        expect(await response.json()).toEqual([])
      })

      test('only the user who added the blog sees the remove button', async ({ page, request }) => {
        const blog = page.locator('.blog')
        const removeButton = blog.getByRole('button', { name: 'remove' })

        await blog.getByRole('button', { name: 'view' }).click()
        await expect(removeButton).toBeVisible()

        const created = await request.post('/api/users', { data: otherUser })
        expect(created.status()).toBe(201)
        await page.getByRole('button', { name: 'logout' }).click()
        await loginWith(page, otherUser.username, otherUser.password)
        await expect(page.getByText('Arto Hellas logged in')).toBeVisible()

        // a closed blog never shows the button, so it has to be open first
        await blog.getByRole('button', { name: 'view' }).click()
        await expect(blog).toContainText('Matti Luukkainen')
        await expect(removeButton).not.toBeVisible()
      })
    })
  })
})
