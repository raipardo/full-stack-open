const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const loginRouter = require('express').Router()
const User = require('../models/user')
const config = require('../utils/config')

loginRouter.post('/', async (request, response) => {
  const { username, password } = request.body ?? {}

  if (typeof username !== 'string' || typeof password !== 'string') {
    return response.status(400).json({ error: 'username and password are required' })
  }

  const user = await User.findOne({ username })
  const passwordCorrect = user !== null && await bcrypt.compare(password, user.passwordHash)

  // the same answer for both, so it doesn't tell which one was wrong
  if (!passwordCorrect) {
    return response.status(401).json({ error: 'invalid username or password' })
  }

  // everyone can read what's in a token, so never put a secret in it
  const userForToken = { username: user.username, id: user._id }
  const token = jwt.sign(userForToken, config.SECRET, { expiresIn: '1h' })

  response.json({ token, username: user.username, name: user.name })
})

module.exports = loginRouter
