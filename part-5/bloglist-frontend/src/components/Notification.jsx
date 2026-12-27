const Notification = ({ notification }) => {
  // null means: draw nothing at all
  if (notification === null) {
    return null
  }

  // the type is 'success' or 'error', the same names as in index.css
  return (
    <div className={notification.type}>{notification.message}</div>
  )
}

export default Notification
