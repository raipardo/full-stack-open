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

const expectBlogInformation = () => {
  expect(screen.getByRole('heading')).toHaveTextContent(blog.title)
  expect(screen.getByText('by Edsger W. Dijkstra')).toBeVisible()
  expect(screen.getByRole('link', { name: blog.url })).toHaveAttribute('href', blog.url)
  expect(screen.getByText('1234 likes')).toBeVisible()
}

// the names of all buttons, so a button too many is found as well
const buttonNames = () =>
  screen.queryAllByRole('button').map(button => button.textContent)

describe('a user who is not logged in', () => {
  test('sees the blog information and the likes, but no buttons', () => {
    render(<Blog blog={blog} user={null} />)

    expectBlogInformation()
    expect(screen.getByText('Added by Matti Luukkainen')).toBeVisible()
    expect(buttonNames()).toEqual([])
  })

  test('sees no buttons on an old blog without a creator', () => {
    render(<Blog blog={{ ...blog, user: undefined }} user={null} />)

    expectBlogInformation()
    expect(buttonNames()).toEqual([])
  })
})

test('one like is not called "1 likes"', () => {
  render(<Blog blog={{ ...blog, likes: 1 }} user={null} />)

  expect(screen.getByText('1 like')).toBeVisible()
})

describe('a logged-in user who is not the creator', () => {
  test('sees only the like button', () => {
    render(<Blog blog={blog} user={anotherUser} />)

    expectBlogInformation()
    expect(buttonNames()).toEqual(['like'])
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
})

describe('the creator of the blog', () => {
  test('sees the remove button too', () => {
    render(<Blog blog={blog} user={creator} />)

    expectBlogInformation()
    expect(buttonNames()).toEqual(['like', 'remove'])
  })
})
