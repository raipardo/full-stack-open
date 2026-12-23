const Notification = (props) => {
  // null means: draw nothing at all
  if (props.notification === null) {
    return null
  }

  // the type is 'success' or 'error', the same names as in index.css
  return (
    <div className={props.notification.type}>{props.notification.message}</div>
  )
}

export default Notification
