import { useState } from 'react'

const Statistics = (props) => {
  // worked out from the props on every render, so they never need their own state
  const all = props.good + props.neutral + props.bad

  // no clicks yet: show a message instead of numbers (and avoid dividing by 0)
  if (all === 0) {
    return <div>No feedback given</div>
  }

  const average = (props.good - props.bad) / all
  const positive = (props.good * 100) / all

  return (
    <div>
      <div>good {props.good}</div>
      <div>neutral {props.neutral}</div>
      <div>bad {props.bad}</div>
      <div>all {all}</div>
      <div>average {average}</div>
      <div>positive {positive} %</div>
    </div>
  )
}

const App = () => {
  // save clicks of each button to its own state
  const [good, setGood] = useState(0)
  const [neutral, setNeutral] = useState(0)
  const [bad, setBad] = useState(0)

  return (
    <div>
      <h1>give feedback</h1>
      <button onClick={() => setGood(good + 1)}>good</button>
      <button onClick={() => setNeutral(neutral + 1)}>neutral</button>
      <button onClick={() => setBad(bad + 1)}>bad</button>
      <h1>statistics</h1>
      <Statistics good={good} neutral={neutral} bad={bad} />
    </div>
  )
}

export default App
