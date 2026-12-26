const mongoose = require('mongoose')

// node mongo.js yourpassword                 -> shows everyone
// node mongo.js yourpassword "Anna" 040-123  -> adds a person
if (process.argv.length !== 3 && process.argv.length !== 5) {
  console.log('give a password, or a password, a name and a number')
  process.exit(1)
}

// the first two are always node and the name of this file
const [, , password, name, number] = process.argv

// the password comes from the command line, so it is never saved in git
const url = `mongodb+srv://fullstack:${encodeURIComponent(password)}@cluster1.miiwxvp.mongodb.net/fullStackOpenPhonebook?appName=Cluster1`

const personSchema = new mongoose.Schema({
  name: String,
  number: String
})

const Person = mongoose.model('Person', personSchema)

const showEveryone = () => {
  return Person.find({}).then((persons) => {
    console.log('phonebook:')
    persons.forEach((person) => {
      console.log(person.name, person.number)
    })
  })
}

const addPerson = () => {
  const person = new Person({ name, number })

  return person.save().then(() => {
    console.log(`added ${name} number ${number} to phonebook`)
  })
}

mongoose
  .connect(url, { family: 4 })
  .then(() => (name ? addPerson() : showEveryone()))
  .catch((error) => {
    console.log('something went wrong:', error.message)
  })
  // finally waits for everything above, so the work is done before we close
  .finally(() => mongoose.connection.close())
