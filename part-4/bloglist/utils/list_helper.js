const dummy = (blogs) => {
  return 1
}

const totalLikes = (blogs) => {
  // starts at 0, so it also works for an empty list
  return blogs.reduce((sum, blog) => sum + blog.likes, 0)
}

module.exports = {
  dummy,
  totalLikes
}
