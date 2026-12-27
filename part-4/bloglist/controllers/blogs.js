const jwt = require('jsonwebtoken')
const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const User = require('../models/user')
const config = require('../utils/config')

blogsRouter.get('/', async (request, response) => {
  const blogs = await Blog.find({}).populate('user', { username: 1, name: 1 })
  response.json(blogs)
})

blogsRouter.post('/', async (request, response) => {
  // verify throws an error if the token is missing, wrong or too old
  const decodedToken = jwt.verify(request.token, config.SECRET)
  const user = await User.findById(decodedToken.id)

  if (!user) {
    return response.status(401).json({ error: 'the user of this token does not exist' })
  }

  const blog = new Blog({ ...request.body, user: user._id })
  const savedBlog = await blog.save()

  // the user has to know the blog too
  user.blogs.push(savedBlog._id)
  await user.save()

  response.status(201).json(savedBlog)
})

blogsRouter.delete('/:id', async (request, response) => {
  const decodedToken = jwt.verify(request.token, config.SECRET)
  const blog = await Blog.findById(request.params.id)

  // already gone, so there is nothing left to do
  if (!blog) {
    return response.status(204).end()
  }

  // blog.user is an object, so it has to become text before we compare it
  if (!blog.user || blog.user.toString() !== decodedToken.id) {
    return response.status(403).json({ error: 'only the creator can delete a blog' })
  }

  await blog.deleteOne()

  // the user has to forget the blog too
  await User.findByIdAndUpdate(blog.user, { $pull: { blogs: blog._id } })

  response.status(204).end()
})

blogsRouter.put('/:id', async (request, response) => {
  // missing likes count as 0, the same as for a new blog
  const { title, author, url, likes = 0 } = request.body ?? {}

  const blog = await Blog.findById(request.params.id)

  // someone else may have deleted this blog already
  if (!blog) {
    return response.status(404).end()
  }

  blog.title = title
  blog.author = author
  blog.url = url
  blog.likes = likes

  const updatedBlog = await blog.save()
  response.json(updatedBlog)
})

module.exports = blogsRouter
