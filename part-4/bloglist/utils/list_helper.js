const _ = require('lodash')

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

const mostBlogs = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  // how many blogs each author has, like { 'Michael Chan': 1, ... }
  const counts = _.countBy(blogs, 'author')
  // the same as a list, like [{ author: 'Michael Chan', blogs: 1 }, ...]
  const authors = _.map(counts, (count, author) => ({ author, blogs: count }))

  return _.maxBy(authors, 'blogs')
}

const mostLikes = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  // the blogs of each author, like { 'Michael Chan': [blog, ...], ... }
  const blogsByAuthor = _.groupBy(blogs, 'author')
  const authors = _.map(blogsByAuthor, (authorsBlogs, author) => ({
    author,
    likes: totalLikes(authorsBlogs)
  }))

  return _.maxBy(authors, 'likes')
}

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog,
  mostBlogs,
  mostLikes
}
