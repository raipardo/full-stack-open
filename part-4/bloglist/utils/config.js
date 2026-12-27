// the only file that reads the environment variables
require('dotenv').config()

const PORT = process.env.PORT || 3003

// the tests have their own database, so the real blogs are safe
const MONGODB_URI = process.env.NODE_ENV === 'test'
  ? process.env.TEST_MONGODB_URI
  : process.env.MONGODB_URI

module.exports = { MONGODB_URI, PORT }
