const { test, after, beforeEach } = require('node:test')
const assert = require('node:assert')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const User = require('../models/user')
const config = require('../utils/config')
const helper = require('./test_helper')

const api = supertest(app)

beforeEach(async () => {
  await User.deleteMany({})

  const passwordHash = await bcrypt.hash('sekret', 10)
  await User.create({ username: 'root', name: 'Superuser', passwordHash })
})

test('the right username and password give a token', async () => {
  const response = await api
    .post('/api/login')
    .send({ username: 'root', password: 'sekret' })
    .expect(200)
    .expect('Content-Type', /application\/json/)

  const { token, ...rest } = response.body
  assert.deepStrictEqual(rest, { username: 'root', name: 'Superuser' })

  // the token was made with our secret, and it says who the user is
  const [user] = await helper.usersInDb()
  const decodedToken = jwt.verify(token, config.SECRET)
  assert.strictEqual(decodedToken.username, 'root')
  assert.strictEqual(decodedToken.id, user.id)
})

// the same test runs once for each of these logins
const wrongLogins = [
  { reason: 'a wrong password', login: { username: 'root', password: 'wrong' }, status: 401 },
  { reason: 'an unknown username', login: { username: 'nobody', password: 'sekret' }, status: 401 },
  { reason: 'no password', login: { username: 'root' }, status: 400 }
]

wrongLogins.forEach(({ reason, login, status }) => {
  test(`a login with ${reason} gives ${status} and no token`, async () => {
    const response = await api.post('/api/login').send(login).expect(status)

    assert.ok(response.body.error)
    assert.strictEqual(response.body.token, undefined)
  })
})

test('a wrong password and an unknown username give the same answer', async () => {
  const wrongPassword = await api.post('/api/login').send({ username: 'root', password: 'wrong' })
  const unknownUser = await api.post('/api/login').send({ username: 'nobody', password: 'wrong' })

  assert.strictEqual(wrongPassword.status, 401)
  assert.strictEqual(unknownUser.status, 401)
  assert.deepStrictEqual(wrongPassword.body, unknownUser.body)
})

after(async () => {
  await mongoose.connection.close()
})
