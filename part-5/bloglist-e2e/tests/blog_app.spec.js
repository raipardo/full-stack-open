const { test, expect, beforeEach, describe } = require('@playwright/test')
const { loginWith, createBlog, openBlog } = require('./helper')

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

  test('a visitor without a login cannot open the form for a new blog', async ({ page }) => {
    await expect(page.getByRole('link', { name: 'login' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'new blog' })).toHaveCount(0)

    // typing the address does not help either
    await page.goto('/create')
    await expect(page.getByText('log in to application')).toBeVisible()
    await expect(page).toHaveURL('/login')
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(page, testUser.username, testUser.password)

      await expect(page.getByText('Matti Luukkainen logged in')).toBeVisible()
      await expect(page).toHaveURL('/')
    })

    test('fails with a wrong password', async ({ page }) => {
      await loginWith(page, testUser.username, 'wrong')

      const error = page.getByRole('alert')
      await expect(error).toContainText('wrong username or password')
      // the dark red of an error in Material UI
      await expect(error).toHaveCSS('color', 'rgb(95, 33, 32)')
      // the form is still there, so the user can try it again
      await expect(page).toHaveURL('/login')
      await expect(page.getByText('Matti Luukkainen logged in')).not.toBeVisible()
    })

    test('fails with a wrong username', async ({ page }) => {
      await loginWith(page, 'nobody', testUser.password)

      await expect(page.getByRole('alert')).toContainText('wrong username or password')
      await expect(page).toHaveURL('/login')
      await expect(page.getByRole('button', { name: 'logout' })).not.toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await loginWith(page, testUser.username, testUser.password)
    })

    test('a new blog can be created', async ({ page }) => {
      await createBlog(page, testBlog)
      await expect(page).toHaveURL('/')

      // the green message has the title too, so we look only in the list
      const blogs = page.getByRole('listitem')
      await expect(blogs).toHaveCount(1)
      await expect(blogs).toContainText('On let vs const by Dan Abramov')

      // after a reload the page only shows what the backend has saved
      await page.reload()
      await expect(blogs).toContainText('On let vs const by Dan Abramov')
    })

    test('the form for a new blog is still there after a reload', async ({ page }) => {
      await page.getByRole('link', { name: 'new blog' }).click()
      await expect(page).toHaveURL('/create')

      await page.reload()
      await expect(page.getByRole('heading', { name: 'create new' })).toBeVisible()
      await expect(page).toHaveURL('/create')
    })

    test('after an error the form stays open and keeps its text', async ({ page }) => {
      await page.getByRole('link', { name: 'new blog' }).click()
      await page.getByLabel('author').fill(testBlog.author)
      await page.getByRole('button', { name: 'create' }).click()

      await expect(page.getByRole('alert')).toContainText('adding the blog failed')
      await expect(page).toHaveURL('/create')
      await expect(page.getByLabel('author')).toHaveValue(testBlog.author)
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

      const blogs = page.getByRole('listitem')
      await expect(blogs).toContainText([
        'Canonical string reduction',
        'First class tests',
        'React patterns'
      ])

      await openBlog(page, 'First class tests')
      const blog = page.getByRole('article')
      await blog.getByRole('button', { name: 'like' }).click()
      await expect(blog.getByText('3 likes', { exact: true })).toBeVisible()
      await blog.getByRole('button', { name: 'like' }).click()
      await expect(blog.getByText('4 likes', { exact: true })).toBeVisible()

      await page.getByRole('link', { name: 'blogs', exact: true }).click()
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
        await expect(page.getByRole('listitem')).toContainText('On let vs const by Dan Abramov')
      })

      test('a visitor without a login can open the blog, but not like it', async ({ page }) => {
        await page.getByRole('button', { name: 'logout' }).click()
        await openBlog(page, testBlog.title)

        const blog = page.getByRole('article')
        await expect(blog.getByText('0 likes', { exact: true })).toBeVisible()
        await expect(blog.getByRole('button')).toHaveCount(0)
      })

      test('the blog can be liked', async ({ page }) => {
        await openBlog(page, testBlog.title)
        const blog = page.getByRole('article')
        await expect(blog.getByText('0 likes', { exact: true })).toBeVisible()

        await blog.getByRole('button', { name: 'like' }).click()
        await expect(blog.getByText('1 like', { exact: true })).toBeVisible()

        // after a reload the page only shows what the backend has saved
        await page.reload()
        await expect(blog.getByText('1 like', { exact: true })).toBeVisible()
      })

      test('the user who added the blog can delete it', async ({ page, request }) => {
        // with a second blog we see that only the right one is deleted
        const otherBlog = blogsWithLikes[0]
        await createBlog(page, otherBlog)
        await openBlog(page, testBlog.title)

        // without this, Playwright answers every dialog with Cancel
        let question
        page.once('dialog', dialog => {
          question = dialog.message()
          return dialog.accept()
        })
        await page.getByRole('button', { name: 'remove' }).click()

        await expect(page.getByText('removed On let vs const by Dan Abramov')).toBeVisible()
        await expect(page).toHaveURL('/')
        await expect(page.getByRole('listitem')).toHaveCount(1)
        await expect(page.getByRole('listitem')).toContainText(otherBlog.title)
        expect(question).toBe('Remove blog On let vs const by Dan Abramov')

        // the blog is gone from the database too, not only from the page
        const response = await request.get('/api/blogs')
        const titles = (await response.json()).map(blog => blog.title)
        expect(titles).toEqual([otherBlog.title])
      })

      test('another user can like the blog, but not delete it', async ({ page, request }) => {
        const blog = page.getByRole('article')
        const removeButton = blog.getByRole('button', { name: 'remove' })

        await openBlog(page, testBlog.title)
        await expect(removeButton).toBeVisible()

        const created = await request.post('/api/users', { data: otherUser })
        expect(created.status()).toBe(201)
        await page.getByRole('button', { name: 'logout' }).click()
        await loginWith(page, otherUser.username, otherUser.password)
        await expect(page.getByText('Arto Hellas logged in')).toBeVisible()

        // the list never shows the button, so the blog has to be open first
        await openBlog(page, testBlog.title)
        await expect(blog).toContainText('Added by Matti Luukkainen')
        await expect(removeButton).not.toBeVisible()

        await blog.getByRole('button', { name: 'like' }).click()
        await expect(blog.getByText('1 like', { exact: true })).toBeVisible()
        await page.reload()
        await expect(blog.getByText('1 like', { exact: true })).toBeVisible()
        await expect(removeButton).not.toBeVisible()
      })
    })
  })
})
