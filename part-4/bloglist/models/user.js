const mongoose = require('mongoose')

const userSchema = mongoose.Schema({
  username: {
    type: String,
    required: true,
    minLength: 3,
    unique: true // not a check by mongoose, the database itself refuses it
  },
  name: String,
  passwordHash: String,
  // the ids of the blogs this user has added
  blogs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Blog' }],
})

// how a user looks as JSON: the hash must never leave the server
userSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString()
    delete returnedObject._id
    delete returnedObject.__v
    delete returnedObject.passwordHash
  }
})

module.exports = mongoose.model('User', userSchema)
