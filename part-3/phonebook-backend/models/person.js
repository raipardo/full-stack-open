const mongoose = require('mongoose')

// the address has the password in it, so it comes from the .env file
// and we never print it
const url = process.env.MONGODB_URI

mongoose
  .connect(url, { family: 4 })
  .then(() => {
    console.log('connected to MongoDB')
  })
  .catch((error) => {
    console.log('error connecting to MongoDB:', error.message)
  })

// mongoose checks these rules every time a person is saved
const personSchema = new mongoose.Schema({
  name: {
    type: String,
    minLength: 3,
    required: true
  },
  number: {
    type: String,
    minLength: 8,
    required: true,
    validate: {
      // 2 or 3 digits, a -, and then only digits until the end
      validator: (number) => /^\d{2,3}-\d+$/.test(number),
      message: (props) =>
        `${props.value} is not a valid phone number, it should look like 09-1234556 or 040-22334455`
    }
  }
})

// how a person looks as JSON: id instead of _id, and no __v
personSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString()
    delete returnedObject._id
    delete returnedObject.__v
  }
})

module.exports = mongoose.model('Person', personSchema)
