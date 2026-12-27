const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const User = require('../models/user')

blogsRouter.get('/', async (request, response) => {
  const blogs = await Blog.find({}).populate('user', { username: 1, name: 1 })
  response.json(blogs)
})

blogsRouter.post('/', async (request, response) => {
  // for now this is just any user, from 4.19 on it's the one who is logged in
  const user = await User.findOne({})

  if (!user) {
    return response.status(400).json({ error: 'a blog needs a creator, so add a user first' })
  }

  const blog = new Blog({ ...request.body, user: user._id })
  const savedBlog = await blog.save()

  // the user has to know the blog too
  user.blogs.push(savedBlog._id)
  await user.save()

  response.status(201).json(savedBlog)
})

blogsRouter.delete('/:id', async (request, response) => {
  await Blog.findByIdAndDelete(request.params.id)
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
