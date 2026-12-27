// the author is not required, so it can be missing
const titleAndAuthor = (blog) =>
  blog.author ? `${blog.title} by ${blog.author}` : blog.title

export default titleAndAuthor
