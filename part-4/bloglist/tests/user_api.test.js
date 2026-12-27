const { test, after, beforeEach } = require('node:test')
const assert = require('node:assert')
const bcrypt = require('bcrypt')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const User = require('../models/user')
const helper = require('./test_helper')

const api = supertest(app)

beforeEach(async () => {
  await User.deleteMany({})

  const passwordHash = await bcrypt.hash('sekret', 10)
  await User.create({ username: 'root', name: 'Superuser', passwordHash })
})

test('a new user can be created', async () => {
  const newUser = {
    username: 'mluukkai',
    name: 'Matti Luukkainen',
    password: 'salainen'
  }

  const response = await api
    .post('/api/users')
    .send(newUser)
    .expect(201)
    .expect('Content-Type', /application\/json/)

  const usersAtEnd = await helper.usersInDb()
  assert.strictEqual(usersAtEnd.length, 2)

  const savedUser = usersAtEnd.find((user) => user.username === newUser.username)
  assert.strictEqual(savedUser.name, newUser.name)
  assert.deepStrictEqual(response.body, savedUser)
})

test('the password is saved only as a hash', async () => {
  const password = 'salainen'

  await api
    .post('/api/users')
    .send({ username: 'hellas', name: 'Arto Hellas', password })
    .expect(201)

  // lean gives exactly what is in the database, without our toJSON
  const savedUser = await User.findOne({ username: 'hellas' }).lean()
  assert.ok(!JSON.stringify(savedUser).includes(password))
  assert.ok(await bcrypt.compare(password, savedUser.passwordHash))
})

test('all users are returned, without their password hashes', async () => {
  const response = await api
    .get('/api/users')
    .expect(200)
    .expect('Content-Type', /application\/json/)

  const [{ id }] = await helper.usersInDb()
  assert.deepStrictEqual(response.body, [{ username: 'root', name: 'Superuser', id }])
})

after(async () => {
  await mongoose.connection.close()
})
