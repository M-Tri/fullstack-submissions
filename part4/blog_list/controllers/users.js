const bcrypt = require('bcrypt')
const usersRouter = require('express').Router()
const User = require('../models/user')

usersRouter.get('/', async (request, response) => {
  const users = await User.find({}).populate('blogs')
  response.json(users)
})

usersRouter.post('/', async (request, response, next) => {
  const { username, name, password, blogs } = request.body

  if (!password || password.length < 3) {
    const error = new Error(`password \`${password}\` must be at least 3 characters long`)
    error.name = 'ValidationError'
    return next(error)
  }

  const saltRounds = 10
  const passwordHash = await bcrypt.hash(password, saltRounds)

  const user = await new User({
    username,
    name,
    passwordHash,
    blogs, 
  }).save()
  
  const savedUser = await user.populate('blogs')

  response.status(201).json(savedUser)
})

module.exports = usersRouter