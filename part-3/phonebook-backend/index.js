// reads .env, so it has to come before the Person module that needs it
require('dotenv').config()
const express = require('express')
const morgan = require('morgan')
const Person = require('./models/person')

const app = express()

// our own token: the data that was sent with the request
morgan.token('body', (request) => JSON.stringify(request.body))

// logs every request, so it has to come before everything else
// this is the tiny format with :body added at the end
app.use(
  morgan(':method :url :status :res[content-length] - :response-time ms :body')
)

// serves the built frontend, which npm run build:ui puts in the dist folder
app.use(express.static('dist'))

// reads the JSON that is sent to us and puts it in request.body
app.use(express.json())

app.get('/api/persons', (request, response, next) => {
  Person.find({})
    .then((people) => {
      response.json(people)
    })
    .catch((error) => next(error))
})

app.get('/api/persons/:id', (request, response, next) => {
  Person.findById(request.params.id)
    .then((person) => {
      if (person) {
        response.json(person)
      } else {
        response.status(404).end()
      }
    })
    .catch((error) => next(error))
})

app.delete('/api/persons/:id', (request, response, next) => {
  // then starts the job, and we answer only when it is done
  Person.findByIdAndDelete(request.params.id)
    .then(() => {
      response.status(204).end()
    })
    .catch((error) => next(error))
})

app.post('/api/persons', (request, response, next) => {
  // the body is undefined if the request has no JSON at all
  const body = request.body ?? {}

  // return stops here, so a bad person is never added
  if (!body.name) {
    return response.status(400).json({ error: 'name is missing' })
  }

  if (!body.number) {
    return response.status(400).json({ error: 'number is missing' })
  }

  // no id here, because MongoDB makes one
  const person = new Person({
    name: body.name,
    number: body.number
  })

  person
    .save()
    .then((savedPerson) => {
      response.status(201).json(savedPerson)
    })
    .catch((error) => next(error))
})

app.put('/api/persons/:id', (request, response, next) => {
  const { number } = request.body ?? {}

  if (!number) {
    return response.status(400).json({ error: 'number is missing' })
  }

  Person.findById(request.params.id)
    .then((person) => {
      // someone else may have deleted this person already
      if (!person) {
        return response.status(404).end()
      }

      person.number = number

      // this return lets the catch below see errors from save too
      return person.save().then((updatedPerson) => {
        response.json(updatedPerson)
      })
    })
    .catch((error) => next(error))
})

app.get('/info', (request, response, next) => {
  // created here, so it is the time of this request
  const time = new Date()

  // the database only counts, so we don't fetch all the people
  Person.countDocuments({})
    .then((count) => {
      response.send(`
        <p>Phonebook has info for ${count} people</p>
        <p>${time}</p>
      `)
    })
    .catch((error) => next(error))
})

// four parameters tell Express that this one is for errors
const errorHandler = (error, request, response, next) => {
  console.error(error.message)

  if (error.name === 'CastError') {
    return response.status(400).json({ error: 'malformatted id' })
  }

  // we don't know this error, so Express answers like before
  next(error)
}

// has to be the last app.use, after all the routes
app.use(errorHandler)

// a hosting service tells us its port, on our own computer it is 3001
const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
