const { test, after, beforeEach } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const helper = require('./test_helper')

// these tests delete all blogs, so they must never use the real database
if (process.env.NODE_ENV !== 'test') {
  throw new Error('start the tests with npm test')
}

const api = supertest(app)

beforeEach(async () => {
  await Blog.deleteMany({})
  await Blog.insertMany(helper.initialBlogs)
})

test('all blogs are returned as json', async () => {
  const response = await api
    .get('/api/blogs')
    .expect(200)
    .expect('Content-Type', /application\/json/)

  assert.strictEqual(response.body.length, helper.initialBlogs.length)
})

test('the unique identifier of a blog is named id', async () => {
  const response = await api.get('/api/blogs')

  // an empty list would pass without checking anything
  assert.ok(response.body.length > 0)

  response.body.forEach((blog) => {
    assert.ok(blog.id, 'id is missing')
    assert.strictEqual(blog._id, undefined)
  })
})

// without this, the open connection keeps the test run going forever
after(async () => {
  await mongoose.connection.close()
})
