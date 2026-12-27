import { render } from '@testing-library/react'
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
