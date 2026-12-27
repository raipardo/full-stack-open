const Blog = ({ blog, user, likeBlog, removeBlog }) => {
  // a visitor has no user, and an old blog has no creator
  const isOwn = user !== null && blog.user?.username === user.username

  return (
    <div className="blog">
      <h3>{blog.author ? `${blog.author}: ${blog.title}` : blog.title}</h3>
      <div>
        <a href={blog.url}>{blog.url}</a>
      </div>
      <div>
        likes {blog.likes}
        {user !== null && (
          <button onClick={() => likeBlog(blog)}>like</button>
        )}
      </div>
      {blog.user && <div>Added by {blog.user.name}</div>}
      {isOwn && (
        <button onClick={() => removeBlog(blog)}>remove</button>
      )}
    </div>
  )
}

export default Blog
