import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

const creator = { username: 'mluukkai', name: 'Matti Luukkainen' }
const anotherUser = { username: 'hellas', name: 'Arto Hellas' }

const blog = {
  id: '5a422aa71b54a676234d17f8',
  title: 'Go To Statement Considered Harmful',
  author: 'Edsger W. Dijkstra',
  url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
  likes: 1234,
  user: creator
}

test('shows all details of the blog', () => {
  const { container } = render(<Blog blog={blog} user={null} />)
  const element = container.querySelector('.blog')

  expect(element).toHaveTextContent(blog.title)
  expect(element).toHaveTextContent(blog.author)
  expect(element).toHaveTextContent('likes 1234')
  expect(element).toHaveTextContent('Added by Matti Luukkainen')
  expect(screen.getByRole('link')).toHaveAttribute('href', blog.url)
})

test('a visitor without a login sees no buttons', () => {
  render(<Blog blog={blog} user={null} />)

  expect(screen.getByText(blog.url)).toBeVisible()
  expect(screen.queryByRole('button')).toBeNull()
})

test('a visitor sees no buttons on an old blog without a creator', () => {
  render(<Blog blog={{ ...blog, user: undefined }} user={null} />)

  expect(screen.getByText(blog.url)).toBeVisible()
  expect(screen.queryByRole('button')).toBeNull()
})

test('the creator can like and remove the blog', () => {
  render(<Blog blog={blog} user={creator} />)

  expect(screen.getByRole('button', { name: 'like' })).toBeVisible()
  expect(screen.getByRole('button', { name: 'remove' })).toBeVisible()
})

test('another user can like the blog, but not remove it', () => {
  render(<Blog blog={blog} user={anotherUser} />)

  expect(screen.getByRole('button', { name: 'like' })).toBeVisible()
  expect(screen.queryByRole('button', { name: 'remove' })).toBeNull()
})

test('calls the like function twice when like is clicked twice', async () => {
  const likeBlog = vi.fn()
  render(<Blog blog={blog} user={anotherUser} likeBlog={likeBlog} />)

  const user = userEvent.setup()
  const likeButton = screen.getByRole('button', { name: 'like' })
  await user.click(likeButton)
  await user.click(likeButton)

  expect(likeBlog).toHaveBeenCalledTimes(2)
  expect(likeBlog).toHaveBeenCalledWith(blog)
})
