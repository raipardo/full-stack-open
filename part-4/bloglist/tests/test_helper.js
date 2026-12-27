const jwt = require('jsonwebtoken')
const Blog = require('../models/blog')
const User = require('../models/user')
const config = require('../utils/config')

// the tests delete all blogs and users, so they must never use the real database
if (process.env.NODE_ENV !== 'test') {
  throw new Error('start the tests with npm test')
}

// the blogs that are in the test database before every test
const initialBlogs = [
  {
    title: 'React patterns',
    author: 'Michael Chan',
    url: 'https://reactpatterns.com/',
    likes: 7
  },
  {
    title: 'Canonical string reduction',
    author: 'Edsger W. Dijkstra',
    url: 'http://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html',
    likes: 12
  }
]

// what a blog or a user looks like when the app sends it
const toJson = (documents) => JSON.parse(JSON.stringify(documents))

// these two ask the database directly, without going through the app
const blogsInDb = async () => {
  const blogs = await Blog.find({})
  return toJson(blogs)
}

const usersInDb = async () => {
  const users = await User.find({})
  return toJson(users)
}

// a token like the one a user gets from the login
const tokenFor = (user, options = {}) =>
  jwt.sign({ username: user.username, id: user._id }, config.SECRET, options)

module.exports = { initialBlogs, blogsInDb, usersInDb, tokenFor }
