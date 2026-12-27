import { render, screen } from '@testing-library/react'
import Notification from './Notification'

test('shows nothing when there is no message', () => {
  render(<Notification notification={null} />)

  expect(screen.queryByRole('alert')).toBeNull()
})

test('shows a success message', () => {
  render(<Notification notification={{ message: 'blog added', type: 'success' }} />)

  expect(screen.getByRole('alert')).toHaveTextContent('blog added')
  expect(screen.getByRole('alert')).toHaveClass('MuiAlert-colorSuccess')
})

test('shows an error message', () => {
  render(<Notification notification={{ message: 'login failed', type: 'error' }} />)

  expect(screen.getByRole('alert')).toHaveTextContent('login failed')
  expect(screen.getByRole('alert')).toHaveClass('MuiAlert-colorError')
})
