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

let persons = [
  {
    id: '1',
    name: 'Arto Hellas',
    number: '040-123456'
  },
  {
    id: '2',
    name: 'Ada Lovelace',
    number: '39-44-5323523'
  },
  {
    id: '3',
    name: 'Dan Abramov',
    number: '12-43-234345'
  },
  {
    id: '4',
    name: 'Mary Poppendieck',
    number: '39-23-6423122'
  }
]

app.get('/api/persons', (request, response, next) => {
  Person.find({})
    .then((people) => {
      response.json(people)
    })
    .catch((error) => next(error))
})

app.get('/api/persons/:id', (request, response) => {
  const id = request.params.id
  const person = persons.find((person) => person.id === id)

  if (person) {
    response.json(person)
  } else {
    response.status(404).end()
  }
})

app.delete('/api/persons/:id', (request, response) => {
  const id = request.params.id
  persons = persons.filter((person) => person.id !== id)

  response.status(204).end()
})

const generateId = () => {
  return String(Math.floor(Math.random() * 1000000000))
}

app.post('/api/persons', (request, response) => {
  // the body is undefined if the request has no JSON at all
  const body = request.body ?? {}

  // return stops here, so a bad person is never added
  if (!body.name) {
    return response.status(400).json({ error: 'name is missing' })
  }

  if (!body.number) {
    return response.status(400).json({ error: 'number is missing' })
  }

  if (persons.some((person) => person.name === body.name)) {
    return response.status(400).json({ error: 'name must be unique' })
  }

  const person = {
    id: generateId(),
    name: body.name,
    number: body.number
  }
  persons = persons.concat(person)

  response.status(201).json(person)
})

app.get('/info', (request, response) => {
  // created here, so it is the time of this request
  const time = new Date()

  response.send(`
    <p>Phonebook has info for ${persons.length} people</p>
    <p>${time}</p>
  `)
})

// a hosting service tells us its port, on our own computer it is 3001
const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
