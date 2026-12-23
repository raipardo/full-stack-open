import { useEffect, useState } from 'react'
import Countries from './components/Countries'
import countryService from './services/countries'

const App = () => {
  // null means: the countries haven't arrived yet
  const [countries, setCountries] = useState(null)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    countryService.getAll().then((allCountries) => {
      setCountries(allCountries)
    })
  }, [])

  const handleFilterChange = (event) => {
    setFilter(event.target.value)
  }

  if (countries === null) {
    return <div>Loading countries...</div>
  }

  const countriesToShow = countries.filter((country) =>
    country.name.common.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div>
      <div>
        find countries <input value={filter} onChange={handleFilterChange} />
      </div>
      {filter !== '' && <Countries countries={countriesToShow} />}
    </div>
  )
}

export default App
