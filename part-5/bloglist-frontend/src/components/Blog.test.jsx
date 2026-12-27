import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

const blog = {
  id: '5a422aa71b54a676234d17f8',
  title: 'Go To Statement Considered Harmful',
  author: 'Edsger W. Dijkstra',
  url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
  likes: 1234,
  user: { username: 'mluukkai', name: 'Matti Luukkainen' }
}

test('shows the title and author, but not the url or likes at first', () => {
  const { container } = render(<Blog blog={blog} />)
  const element = container.querySelector('.blog')

  expect(element).toHaveTextContent(blog.title)
  expect(element).toHaveTextContent(blog.author)

  expect(element).not.toHaveTextContent(blog.url)
  expect(element).not.toHaveTextContent('likes')
  expect(element).not.toHaveTextContent('1234')
})

test('shows the url and likes after a click on the view button', async () => {
  const { container } = render(<Blog blog={blog} />)
  const element = container.querySelector('.blog')

  const user = userEvent.setup()
  await user.click(screen.getByText('view'))

  expect(element).toHaveTextContent(blog.url)
  expect(element).toHaveTextContent('likes 1234')
})

test('calls the like function twice when like is clicked twice', async () => {
  const likeBlog = vi.fn()
  render(<Blog blog={blog} likeBlog={likeBlog} />)

  const user = userEvent.setup()
  // the like button is only there when the blog is open
  await user.click(screen.getByText('view'))

  const likeButton = screen.getByText('like')
  await user.click(likeButton)
  await user.click(likeButton)

  expect(likeBlog).toHaveBeenCalledTimes(2)
  expect(likeBlog).toHaveBeenCalledWith(blog)
})
