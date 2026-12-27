const dummy = (blogs) => {
  return 1
}

const totalLikes = (blogs) => {
  // starts at 0, so it also works for an empty list
  return blogs.reduce((sum, blog) => sum + blog.likes, 0)
}

const favoriteBlog = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  // no start value here, so it starts with the first blog
  return blogs.reduce((favorite, blog) =>
    blog.likes > favorite.likes ? blog : favorite
  )
}

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog
}
