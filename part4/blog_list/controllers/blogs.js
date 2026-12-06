const jwt = require('jsonwebtoken')
const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const User = require('../models/user')

blogsRouter.get('/', async (request, response) => {
  const blogs = await Blog.find({}).populate('user')
  response.json(blogs)
})

blogsRouter.post('/', async (request, response) => {
  const decodedToken = jwt.verify(request.token, process.env.SECRET)
  if (!decodedToken.id) {
    return response.status(401).json({ error: 'token invalid' })
  }
  const user = await User.findById(decodedToken.id)

  if (!user) {
    return response.status(400).json({ error: 'UserId missing or not valid' })
  }

  request.body.user = user

  const blog = new Blog(request.body)

  const result = await blog.save()
  response.status(201).json(result)
})

blogsRouter.delete('/:id', async (request, response) => {
  const decodedToken = jwt.verify(request.token, process.env.SECRET)
  if (!decodedToken.id) {
    return response.status(401).json({ error: 'token invalid' })
  }
  const user = await User.findById(decodedToken.id)

  if (!user) {
    return response.status(400).json({ error: 'UserId missing or not valid' })
  }

  const blogToBeDeleted = await Blog.findById(request.params.id)

  if (!blogToBeDeleted) {
    return response.status(204).end()
  }

  if (blogToBeDeleted.user.toString() !== user.id.toString()) {
    return response.status(400).json({ error: 'User is not the creator of this blog' })
  }

  await Blog.findByIdAndDelete(request.params.id)
  return response.status(204).end()
})

blogsRouter.put('/:id', async (request, response) => {
  const { title, author, url, likes } = request.body
  const blogToChange = await Blog.findById(request.params.id)

  if (!blogToChange) {
    return response.status(404).end()
  }

  blogToChange.title = title
  blogToChange.author = author
  blogToChange.url = url
  blogToChange.likes = likes

  const updatedBlog = await blogToChange.save()
  return response.json(updatedBlog)
  })  

module.exports = blogsRouter