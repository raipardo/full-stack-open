const loginWith = async (page, username, password) => {
  await page.getByRole('link', { name: 'login' }).click()
  await page.getByLabel('username').fill(username)
  await page.getByLabel('password').fill(password)
  await page.getByRole('button', { name: 'login' }).click()
}

const createBlog = async (page, { title, author, url }) => {
  await page.getByRole('link', { name: 'new blog' }).click()
  await page.getByLabel('title:').fill(title)
  await page.getByLabel('author:').fill(author)
  await page.getByLabel('url:').fill(url)
  await page.getByRole('button', { name: 'create' }).click()
  // the blog is saved when the page is back at the list
  await page.getByRole('link', { name: title }).waitFor()
}

// opens the page of one blog from the list
const openBlog = async (page, title) => {
  await page.getByRole('link', { name: 'blogs', exact: true }).click()
  await page.getByRole('link', { name: title }).click()
}

module.exports = { loginWith, createBlog, openBlog }
