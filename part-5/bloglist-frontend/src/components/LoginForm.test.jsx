import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LoginForm from './LoginForm'

test('calls login with the username and password', async () => {
  const login = vi.fn()
  render(<LoginForm login={login} />)

  const user = userEvent.setup()
  await user.type(screen.getByLabelText('username'), 'mluukkai')
  await user.type(screen.getByLabelText('password'), 'sekret')
  await user.click(screen.getByRole('button', { name: 'login' }))

  expect(login).toHaveBeenCalledTimes(1)
  expect(login).toHaveBeenCalledWith({ username: 'mluukkai', password: 'sekret' })
})

test('does not show the password while it is typed', () => {
  render(<LoginForm login={() => {}} />)

  expect(screen.getByLabelText('password')).toHaveAttribute('type', 'password')
})
