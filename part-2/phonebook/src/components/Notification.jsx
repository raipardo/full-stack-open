const Notification = (props) => {
  // null means: draw nothing at all
  if (props.message === null) {
    return null
  }

  return <div className="success">{props.message}</div>
}

export default Notification
