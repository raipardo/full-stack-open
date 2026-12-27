const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const { userExtractor } = require('../utils/middleware')

blogsRouter.get('/', async (request, response) => {
  const blogs = await Blog.find({}).populate('user', { username: 1, name: 1 })
  response.json(blogs)
})

blogsRouter.post('/', userExtractor, async (request, response) => {
  const user = request.user

  const blog = new Blog({ ...request.body, user: user._id })
  const savedBlog = await blog.save()

  // the user has to know the blog too
  user.blogs.push(savedBlog._id)
  await user.save()

  response.status(201).json(savedBlog)
})

blogsRouter.delete('/:id', userExtractor, async (request, response) => {
  const user = request.user
  const blog = await Blog.findById(request.params.id)

  // already gone, so there is nothing left to do
  if (!blog) {
    return response.status(204).end()
  }

  // blog.user is an object, so it has to become text before we compare it
  if (!blog.user || blog.user.toString() !== user.id) {
    return response.status(403).json({ error: 'only the creator can delete a blog' })
  }

  await blog.deleteOne()

  // the user has to forget the blog too
  user.blogs.pull(blog._id)
  await user.save()

  response.status(204).end()
})

// everybody who is logged in can like a blog, not only its creator
blogsRouter.put('/:id', userExtractor, async (request, response) => {
  // missing likes count as 0, the same as for a new blog
  // a user in the request is ignored, so nobody can take over a blog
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
  // the frontend needs the name of the creator, the same as in the list
  await updatedBlog.populate('user', { username: 1, name: 1 })
  response.json(updatedBlog)
})

module.exports = blogsRouter
