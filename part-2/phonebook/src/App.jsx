import { useEffect, useState } from 'react'
import Filter from './components/Filter'
import Notification from './components/Notification'
import PersonForm from './components/PersonForm'
import Persons from './components/Persons'
import personService from './services/persons'

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [notification, setNotification] = useState(null)

  // the empty list means: run this only once, after the first draw
  useEffect(() => {
    personService.getAll().then((initialPersons) => {
      setPersons(initialPersons)
    })
  }, [])

  const showNotification = (message) => {
    setNotification(message)
    // take the message away again after 5 seconds
    setTimeout(() => {
      setNotification(null)
    }, 5000)
  }

  const addPerson = (event) => {
    // stop the browser from sending the form and reloading the page
    event.preventDefault()

    // compare the names, because two objects are never equal just by content
    const existingPerson = persons.find((person) => person.name === newName)

    if (existingPerson) {
      const question = `${newName} is already added to phonebook, replace the old number with a new one?`
      if (!window.confirm(question)) {
        return
      }

      // PUT replaces the whole person, so copy everything and change the number
      const changedPerson = { ...existingPerson, number: newNumber }
      personService
        .update(existingPerson.id, changedPerson)
        .then((returnedPerson) => {
          setPersons(
            persons.map((person) =>
              person.id === returnedPerson.id ? returnedPerson : person
            )
          )
          showNotification(`Changed the number of ${returnedPerson.name}`)
          setNewName('')
          setNewNumber('')
        })
      return
    }

    const personObject = { name: newName, number: newNumber }

    // returnedPerson is the saved person, with the id the server gave it
    personService.create(personObject).then((returnedPerson) => {
      setPersons(persons.concat(returnedPerson))
      showNotification(`Added ${returnedPerson.name}`)
      setNewName('')
      setNewNumber('')
    })
  }

  const deletePerson = (person) => {
    if (!window.confirm(`Delete ${person.name} ?`)) {
      return
    }

    // keep everyone except the person who was deleted
    personService.remove(person.id).then(() => {
      setPersons(persons.filter((p) => p.id !== person.id))
    })
  }

  const handleNameChange = (event) => {
    setNewName(event.target.value)
  }

  const handleNumberChange = (event) => {
    setNewNumber(event.target.value)
  }

  const handleFilterChange = (event) => {
    setFilter(event.target.value)
  }

  // compare in small letters, so "arto" also finds "Arto"
  const personsToShow = persons.filter((person) =>
    person.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification message={notification} />
      <Filter value={filter} onChange={handleFilterChange} />

      <h3>Add a new</h3>
      <PersonForm
        onSubmit={addPerson}
        newName={newName}
        onNameChange={handleNameChange}
        newNumber={newNumber}
        onNumberChange={handleNumberChange}
      />

      <h3>Numbers</h3>
      <Persons persons={personsToShow} onDelete={deletePerson} />
    </div>
  )
}

export default App
