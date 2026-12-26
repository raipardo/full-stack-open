const Person = (props) => {
  return (
    <div>
      {props.person.name} {props.person.number}{' '}
      <button onClick={() => props.onDelete(props.person)}>delete</button>
    </div>
  )
}

const Persons = (props) => {
  return (
    <div>
      {props.persons.map((person) => (
        <Person key={person.id} person={person} onDelete={props.onDelete} />
      ))}
    </div>
  )
}

export default Persons
