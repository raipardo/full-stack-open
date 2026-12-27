import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

test('gives the right details to createBlog when a new blog is created', async () => {
  const createBlog = vi.fn()
  render(<BlogForm createBlog={createBlog} />)

  const user = userEvent.setup()
  await user.type(screen.getByLabelText('title:'), 'You’re NOT gonna need it!')
  await user.type(screen.getByLabelText('author:'), 'Ron Jeffries')
  await user.type(screen.getByLabelText('url:'), 'https://ronjeffries.com/xprog/articles/practices/pracnotneed/')
  await user.click(screen.getByText('create'))

  expect(createBlog).toHaveBeenCalledTimes(1)
  expect(createBlog).toHaveBeenCalledWith({
    title: 'You’re NOT gonna need it!',
    author: 'Ron Jeffries',
    url: 'https://ronjeffries.com/xprog/articles/practices/pracnotneed/'
  })
})
