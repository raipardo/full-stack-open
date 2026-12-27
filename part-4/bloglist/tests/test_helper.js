const Blog = require('../models/blog')
const User = require('../models/user')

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

// asks the database directly, without going through the app
const blogsInDb = async () => {
  const blogs = await Blog.find({})
  return blogs.map((blog) => blog.toJSON())
}

const usersInDb = async () => {
  const users = await User.find({})
  return users.map((user) => user.toJSON())
}

module.exports = { initialBlogs, blogsInDb, usersInDb }
