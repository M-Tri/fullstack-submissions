const jwt = require('jsonwebtoken')
const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const User = require('../models/user')
const middlewarer = require('../utils/middleware.js')
const userExtractor = middlewarer.userExtractor

blogsRouter.get('/', async (request, response) => {
  const blogs = await Blog.find({}).populate('user')
  
  response.json(blogs)
})

blogsRouter.post('/', userExtractor, async (request, response) => {
  request.body.user = request.user

  const blog = new Blog(request.body)

  const result = await blog.save()

  response.status(201).json(result)
})

blogsRouter.delete('/:id', userExtractor, async (request, response) => {
  const user = request.user

  const blogToBeDeleted = await Blog.findById(request.params.id)
  
  if (!blogToBeDeleted) {
    return response.status(204).end()
  }

  if (!blogToBeDeleted.user) {
    return response.status(400).json({ error: 'Blog "user" property does not exist or invalid' })
  }

  if (blogToBeDeleted.user.toString() !== user.id.toString()) {
    return response.status(400).json({ error: 'User is not the creator of this blog' })
  }

  await Blog.findByIdAndDelete(request.params.id)

  return response.status(204).end()
})

blogsRouter.put('/:id', userExtractor, async (request, response) => {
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