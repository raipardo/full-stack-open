import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import NavBar from './NavBar'

const user = { username: 'mluukkai', name: 'Matti Luukkainen' }

// a Link only works inside of a router
const renderBar = (props) => render(
  <MemoryRouter>
    <NavBar {...props} />
  </MemoryRouter>
)

const links = () =>
  screen.getAllByRole('link').map(link => [link.textContent, link.getAttribute('href')])

const buttonNames = () =>
  screen.queryAllByRole('button').map(button => button.textContent)

test('a visitor sees the links to the blogs and the login', () => {
  renderBar({ user: null })

  expect(links()).toEqual([['blogs', '/'], ['login', '/login']])
  expect(buttonNames()).toEqual([])
})

test('a logged-in user sees the name, the links and the logout button', async () => {
  const handleLogout = vi.fn()
  renderBar({ user, handleLogout })

  expect(screen.getByText('Matti Luukkainen logged in')).toBeVisible()
  expect(links()).toEqual([['blogs', '/'], ['new blog', '/create']])
  expect(buttonNames()).toEqual(['logout'])

  await userEvent.setup().click(screen.getByRole('button', { name: 'logout' }))
  expect(handleLogout).toHaveBeenCalledTimes(1)
})
