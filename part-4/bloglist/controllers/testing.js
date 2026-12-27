const testingRouter = require('express').Router()
const Blog = require('../models/blog')
const User = require('../models/user')

// deletes everything, so app.js only uses this router in test mode
testingRouter.post('/reset', async (request, response) => {
  await Blog.deleteMany({})
  await User.deleteMany({})

  response.status(204).end()
})

module.exports = testingRouter
