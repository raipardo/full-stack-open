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

// not in the order of their likes, so the page has to sort them
const blogsWithLikes = [
  { title: 'React patterns', author: 'Michael Chan', url: 'https://reactpatterns.com/', likes: 1 },
  { title: 'Canonical string reduction', author: 'Edsger W. Dijkstra', url: 'https://example.com/reduction', likes: 3 },
  { title: 'First class tests', author: 'Robert C. Martin', url: 'https://example.com/tests', likes: 2 }
]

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
    await page.getByRole('link', { name: 'login' }).click()
    await expect(page).toHaveURL('/login')
    await expect(page.getByText('log in to application')).toBeVisible()
    await expect(page.getByLabel('username')).toBeVisible()
    await expect(page.getByLabel('password')).toBeVisible()
    await expect(page.getByRole('button', { name: 'login' })).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, testUser.username, testUser.password)

      await expect(page.getByText('Matti Luukkainen logged in')).toBeVisible()
      await expect(page).toHaveURL('/')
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

    test('the blog with the most likes is always first', async ({ page, request }) => {
      // adding the blogs directly to the backend is faster than with the form
      const login = await request.post('/api/login', { data: testUser })
      const { token } = await login.json()
      for (const blog of blogsWithLikes) {
        const created = await request.post('/api/blogs', {
          data: blog,
          headers: { Authorization: `Bearer ${token}` }
        })
        expect(created.status()).toBe(201)
      }
      await page.reload()

      const blogs = page.locator('.blog')
      await expect(blogs).toContainText([
        'Canonical string reduction',
        'First class tests',
        'React patterns'
      ])

      // the blog moves when it gets likes, so we find it by its title
      const blog = blogs.filter({ hasText: 'First class tests' })
      await blog.getByRole('button', { name: 'view' }).click()
      await blog.getByRole('button', { name: 'like' }).click()
      await expect(blog).toContainText('likes 3')
      await blog.getByRole('button', { name: 'like' }).click()
      await expect(blog).toContainText('likes 4')

      await expect(blogs).toContainText([
        'First class tests',
        'Canonical string reduction',
        'React patterns'
      ])
    })

    describe('and a blog exists', () => {
      beforeEach(async ({ page }) => {
        await createBlog(page, testBlog)
      })

      test('the blogs are still shown after logging out', async ({ page }) => {
        await page.getByRole('button', { name: 'logout' }).click()

        await expect(page.getByRole('link', { name: 'login' })).toBeVisible()
        await expect(page).toHaveURL('/')
        await expect(page.locator('.blog')).toContainText('On let vs const Dan Abramov')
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
