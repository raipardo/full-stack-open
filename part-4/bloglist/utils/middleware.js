const jwt = require('jsonwebtoken')
const User = require('../models/user')
const config = require('./config')
const logger = require('./logger')

// passwords must not be readable in the log
const hidePassword = (key, value) => (key === 'password' ? '***' : value)

const requestLogger = (request, response, next) => {
  logger.info('Method:', request.method)
  logger.info('Path:  ', request.path)
  logger.info('Body:  ', JSON.stringify(request.body, hidePassword))
  logger.info('---')
  next()
}

// takes the token out of the header "Authorization: Bearer eyJhbGci..."
// after this, every route can use request.token
const tokenExtractor = (request, response, next) => {
  const authorization = request.get('authorization')

  if (authorization?.startsWith('Bearer ')) {
    request.token = authorization.replace('Bearer ', '')
  }

  next()
}

// finds out who is logged in, only for routes that need a user
const userExtractor = async (request, response, next) => {
  // verify throws an error if the token is missing, wrong or too old
  const decodedToken = jwt.verify(request.token, config.SECRET)
  const user = await User.findById(decodedToken.id)

  if (!user) {
    return response.status(401).json({ error: 'the user of this token does not exist' })
  }

  request.user = user
  next()
}

const unknownEndpoint = (request, response) => {
  response.status(404).send({ error: 'unknown endpoint' })
}

const errorHandler = (error, request, response, next) => {
  logger.error(error.message)

  if (error.name === 'CastError') {
    return response.status(400).send({ error: 'malformatted id' })
  }

  if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  }

  // the database refuses a username that is already taken
  if (error.name === 'MongoServerError' && error.code === 11000) {
    return response.status(400).json({ error: 'username must be unique' })
  }

  if (error.name === 'TokenExpiredError') {
    return response.status(401).json({ error: 'token expired' })
  }

  if (error.name === 'JsonWebTokenError') {
    return response.status(401).json({ error: 'token missing or invalid' })
  }

  next(error)
}

module.exports = {
  requestLogger,
  tokenExtractor,
  userExtractor,
  unknownEndpoint,
  errorHandler
}
