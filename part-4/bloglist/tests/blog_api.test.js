const { test, after, beforeEach } = require('node:test')
const assert = require('node:assert')
const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')
const helper = require('./test_helper')

const api = supertest(app)

let creator

// adds a blog as the user who is logged in
const postBlog = (blog) => api
  .post('/api/blogs')
  .set('Authorization', `Bearer ${helper.tokenFor(creator)}`)
  .send(blog)

// deletes a blog as this user
const deleteBlog = (id, user = creator) => api
  .delete(`/api/blogs/${id}`)
  .set('Authorization', `Bearer ${helper.tokenFor(user)}`)

// updates a blog as this user
const updateBlog = (id, blog, user = creator) => api
  .put(`/api/blogs/${id}`)
  .set('Authorization', `Bearer ${helper.tokenFor(user)}`)
  .send(blog)

beforeEach(async () => {
  await Blog.deleteMany({})
  await Blog.insertMany(helper.initialBlogs)

  await User.deleteMany({})
  await User.create({ username: 'root', name: 'Superuser', passwordHash: 'not-needed-here' })
  creator = await User.create({ username: 'hellas', name: 'Arto Hellas', passwordHash: 'not-needed-here' })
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

test('a valid blog can be added', async () => {
  const newBlog = {
    title: 'Type wars',
    author: 'Robert C. Martin',
    url: 'http://blog.cleancoder.com/uncle-bob/2016/05/01/TypeWars.html',
    likes: 2
  }

  const response = await postBlog(newBlog)
    .expect(201)
    .expect('Content-Type', /application\/json/)

  const blogsAtEnd = await helper.blogsInDb()
  assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1)

  // everything we sent is saved, only the id and the creator are new
  const savedBlog = blogsAtEnd.find((blog) => blog.title === newBlog.title)
  assert.deepStrictEqual(savedBlog, { ...newBlog, id: savedBlog.id, user: creator.id })

  // and the answer is the saved blog, with its id
  assert.deepStrictEqual(response.body, savedBlog)
})

test('a new blog and its creator show each other in both lists', async () => {
  const title = 'Type wars'
  const author = 'Robert C. Martin'
  const url = 'http://blog.cleancoder.com/uncle-bob/2016/05/01/TypeWars.html'

  const { body: { id } } = await postBlog({ title, author, url }).expect(201)

  const { body: blogs } = await api.get('/api/blogs').expect(200)
  const { body: users } = await api.get('/api/users').expect(200)

  const { user } = blogs.find((blog) => blog.id === id)
  assert.deepStrictEqual(user, { username: 'hellas', name: 'Arto Hellas', id: creator.id })

  // only the logged-in user gets the blog, not just the first one
  const blogsOf = (username) => users.find((user) => user.username === username).blogs
  assert.deepStrictEqual(blogsOf('hellas'), [{ title, author, url, id }])
  assert.deepStrictEqual(blogsOf('root'), [])
})

// the same test runs once for each of these requests
const refusedRequests = [
  { reason: 'without a token', headers: () => ({}) },
  { reason: 'with a made-up token', headers: () => ({ Authorization: 'Bearer made-up' }) },
  {
    reason: 'with a token from another secret',
    headers: () => ({ Authorization: `Bearer ${jwt.sign({ id: creator.id }, 'another secret')}` })
  },
  {
    reason: 'with a token that has expired',
    headers: () => ({ Authorization: `Bearer ${helper.tokenFor(creator, { expiresIn: -1 })}` })
  }
]

refusedRequests.forEach(({ reason, headers }) => {
  test(`a blog ${reason} is refused with 401`, async () => {
    const response = await api
      .post('/api/blogs')
      .set(headers())
      .send(helper.initialBlogs[0])
      .expect(401)

    assert.match(response.body.error, /token/)

    const blogsAtEnd = await helper.blogsInDb()
    assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
  })
})

test('the token of a deleted user is refused with 401', async () => {
  await User.findByIdAndDelete(creator.id)

  await postBlog(helper.initialBlogs[0]).expect(401)
  const [{ id }] = await helper.blogsInDb()
  await deleteBlog(id).expect(401)

  const blogsAtEnd = await helper.blogsInDb()
  assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
})

test('a blog without likes gets 0 likes', async () => {
  const newBlog = {
    title: 'First class tests',
    author: 'Robert C. Martin',
    url: 'http://blog.cleancoder.com/uncle-bob/2017/05/05/TestDefinitions.html'
  }

  const response = await postBlog(newBlog).expect(201)
  assert.strictEqual(response.body.likes, 0)

  const blogsAtEnd = await helper.blogsInDb()
  const savedBlog = blogsAtEnd.find((blog) => blog.id === response.body.id)
  assert.strictEqual(savedBlog.likes, 0)
})

test('a blog without a title is refused with 400', async () => {
  const newBlog = {
    author: 'Robert C. Martin',
    url: 'http://blog.cleancoder.com/uncle-bob/2017/03/03/TDD-Harms-Architecture.html',
    likes: 1
  }

  await postBlog(newBlog).expect(400)

  const blogsAtEnd = await helper.blogsInDb()
  assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
})

test('a blog without a url is refused with 400', async () => {
  const newBlog = {
    title: 'TDD harms architecture',
    author: 'Robert C. Martin',
    likes: 1
  }

  await postBlog(newBlog).expect(400)

  const blogsAtEnd = await helper.blogsInDb()
  assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length)
})

test('a blog can be deleted by its creator', async () => {
  const blogsAtStart = await helper.blogsInDb()
  const { body: { id } } = await postBlog(helper.initialBlogs[0]).expect(201)

  await deleteBlog(id).expect(204)

  // only this blog is gone, and the user doesn't have it anymore either
  assert.deepStrictEqual(await helper.blogsInDb(), blogsAtStart)
  const users = await helper.usersInDb()
  assert.deepStrictEqual(users.find((user) => user.id === creator.id).blogs, [])
})

test('a blog cannot be deleted by another user', async () => {
  const { body: { id } } = await postBlog(helper.initialBlogs[0]).expect(201)
  const blogsAtStart = await helper.blogsInDb()

  const anotherUser = await User.findOne({ username: 'root' })
  await deleteBlog(id, anotherUser).expect(403)

  assert.deepStrictEqual(await helper.blogsInDb(), blogsAtStart)
})

test('a blog cannot be deleted without a token', async () => {
  const { body: { id } } = await postBlog(helper.initialBlogs[0]).expect(201)
  const blogsAtStart = await helper.blogsInDb()

  await api.delete(`/api/blogs/${id}`).expect(401)

  assert.deepStrictEqual(await helper.blogsInDb(), blogsAtStart)
})

test('an old blog without a creator cannot be deleted', async () => {
  const blogsAtStart = await helper.blogsInDb()

  await deleteBlog(blogsAtStart[0].id).expect(403)

  assert.deepStrictEqual(await helper.blogsInDb(), blogsAtStart)
})

test('deleting a blog that is already gone also gives 204', async () => {
  const { body: { id } } = await postBlog(helper.initialBlogs[0]).expect(201)

  await deleteBlog(id).expect(204)
  await deleteBlog(id).expect(204)
})

test('deleting with a malformatted id gives 400', async () => {
  const blogsAtStart = await helper.blogsInDb()

  await deleteBlog('not-an-id').expect(400)

  assert.deepStrictEqual(await helper.blogsInDb(), blogsAtStart)
})

test('the likes of a blog can be updated', async () => {
  const blogsAtStart = await helper.blogsInDb()
  const [blogToUpdate, ...otherBlogs] = blogsAtStart
  const updatedBlog = { ...blogToUpdate, likes: blogToUpdate.likes + 1 }

  const response = await updateBlog(blogToUpdate.id, updatedBlog)
    .expect(200)
    .expect('Content-Type', /application\/json/)

  // the answer is the new version, and only this blog has changed
  assert.deepStrictEqual(response.body, updatedBlog)
  assert.deepStrictEqual(await helper.blogsInDb(), [updatedBlog, ...otherBlogs])
})

test('an update without a title is refused with 400', async () => {
  const blogsAtStart = await helper.blogsInDb()
  const { id, url, likes } = blogsAtStart[0]

  await updateBlog(id, { url, likes }).expect(400)

  assert.deepStrictEqual(await helper.blogsInDb(), blogsAtStart)
})

test('an update without likes gives 0 likes', async () => {
  const [{ id, title, url }] = await helper.blogsInDb()

  const response = await updateBlog(id, { title, url }).expect(200)

  assert.strictEqual(response.body.likes, 0)
})

test('an updated blog comes back with the name of its creator', async () => {
  const { body: { id } } = await postBlog(helper.initialBlogs[0]).expect(201)

  // the like button of the frontend sends the same fields
  const response = await updateBlog(id, { ...helper.initialBlogs[0], likes: 8, user: creator.id })
    .expect(200)

  assert.strictEqual(response.body.likes, 8)
  assert.deepStrictEqual(response.body.user, { username: 'hellas', name: 'Arto Hellas', id: creator.id })
})

test('an update cannot change the creator of a blog', async () => {
  const { body: { id } } = await postBlog(helper.initialBlogs[0]).expect(201)
  const anotherUser = await User.findOne({ username: 'root' })

  await updateBlog(id, { ...helper.initialBlogs[0], user: anotherUser.id })
    .expect(200)

  const blog = await Blog.findById(id)
  assert.strictEqual(blog.user.toString(), creator.id)

  // so the other user still can't delete it
  await deleteBlog(id, anotherUser).expect(403)
})

test('updating a blog that does not exist gives 404', async () => {
  const unusedId = new mongoose.Types.ObjectId().toString()

  await updateBlog(unusedId, helper.initialBlogs[0]).expect(404)
})

test('a blog cannot be updated without a token', async () => {
  const blogsAtStart = await helper.blogsInDb()
  const [blog] = blogsAtStart

  const response = await api
    .put(`/api/blogs/${blog.id}`)
    .send({ ...blog, likes: blog.likes + 1 })
    .expect(401)

  assert.ok(response.body.error)
  assert.deepStrictEqual(await helper.blogsInDb(), blogsAtStart)
})

test('a user can like a blog of another user', async () => {
  const { body: { id } } = await postBlog(helper.initialBlogs[0]).expect(201)
  const anotherUser = await User.findOne({ username: 'root' })

  const response = await updateBlog(id, { ...helper.initialBlogs[0], likes: 8 }, anotherUser)
    .expect(200)

  assert.strictEqual(response.body.likes, 8)
  assert.strictEqual(response.body.user.username, 'hellas')
})

// without this, the open connection keeps the test run going forever
after(async () => {
  await mongoose.connection.close()
})
