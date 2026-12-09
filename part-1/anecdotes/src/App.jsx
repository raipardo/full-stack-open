import { useState } from 'react'

const Anecdote = (props) => {
  return (
    <div>
      <div>{props.text}</div>
      <div>has {props.votes} votes</div>
    </div>
  )
}

const App = () => {
  const anecdotes = [
    'If it hurts, do it more often.',
    'Adding manpower to a late software project makes it later!',
    'The first 90 percent of the code accounts for the first 90 percent of the development time...The remaining 10 percent of the code accounts for the other 90 percent of the development time.',
    'Any fool can write code that a computer can understand. Good programmers write code that humans can understand.',
    'Premature optimization is the root of all evil.',
    'Debugging is twice as hard as writing the code in the first place. Therefore, if you write the code as cleverly as possible, you are, by definition, not smart enough to debug it.',
    'Programming without an extremely heavy use of console.log is same as if a doctor would refuse to use x-rays or blood tests when diagnosing patients.',
    'The only way to go fast, is to go well.'
  ]

  const [selected, setSelected] = useState(0)
  // one vote count per anecdote, all starting at 0: votes[i] belongs to anecdotes[i]
  const [votes, setVotes] = useState(Array(anecdotes.length).fill(0))

  // a random whole number from 0 to anecdotes.length - 1, i.e. a valid position in the array
  const showRandomAnecdote = () => {
    setSelected(Math.floor(Math.random() * anecdotes.length))
  }

  // never change state directly: copy the array, change the copy, set the copy
  const vote = () => {
    const copy = [...votes]
    copy[selected] += 1
    setVotes(copy)
  }

  // worked out from the votes on every render: the position of the highest count
  // (on a tie, indexOf gives the first one, which the exercise allows)
  const mostVoted = votes.indexOf(Math.max(...votes))

  return (
    <div>
      <h1>Anecdote of the day</h1>
      <Anecdote text={anecdotes[selected]} votes={votes[selected]} />
      <button onClick={vote}>vote</button>
      <button onClick={showRandomAnecdote}>next anecdote</button>
      <h1>Anecdote with most votes</h1>
      <Anecdote text={anecdotes[mostVoted]} votes={votes[mostVoted]} />
    </div>
  )
}

export default App
