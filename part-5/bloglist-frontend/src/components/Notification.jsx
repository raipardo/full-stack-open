import { Alert } from '@mui/material'

const Notification = ({ notification }) => {
  // null means: draw nothing at all
  if (notification === null) {
    return null
  }

  // the type is 'success' or 'error', the same names as in Material UI
  return (
    <Alert severity={notification.type}>{notification.message}</Alert>
  )
}

export default Notification
