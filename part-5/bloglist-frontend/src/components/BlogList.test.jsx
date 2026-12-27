import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import BlogList from './BlogList'

const blogs = [
  { id: '1', title: 'React patterns', author: 'Michael Chan', url: 'https://reactpatterns.com/', likes: 1234 },
  { id: '2', title: 'First class tests', author: 'Robert C. Martin', url: 'https://example.com/tests', likes: 5678 }
]

// a Link only works inside of a router
const renderList = () => render(
  <MemoryRouter>
    <BlogList blogs={blogs} />
  </MemoryRouter>
)

test('shows the title and author of the blogs, but not the url or likes', () => {
  renderList()
  const list = screen.getByRole('list')

  expect(list).toHaveTextContent('React patterns by Michael Chan')
  expect(list).toHaveTextContent('First class tests by Robert C. Martin')

  expect(list).not.toHaveTextContent('https')
  expect(list).not.toHaveTextContent('1234')
  expect(list).not.toHaveTextContent('5678')
})

test('every blog leads to its own page, the one with the most likes first', () => {
  renderList()
  const addresses = screen.getAllByRole('link').map(link => link.getAttribute('href'))

  expect(addresses).toEqual(['/blogs/2', '/blogs/1'])
})
