import { useEffect, useState } from 'react'
import Countries from './components/Countries'
import countryService from './services/countries'

const App = () => {
  // null means: the countries haven't arrived yet
  const [countries, setCountries] = useState(null)
  const [filter, setFilter] = useState('')
  // the country opened with a Show button, or null
  const [selectedCountry, setSelectedCountry] = useState(null)

  useEffect(() => {
    countryService.getAll().then((allCountries) => {
      setCountries(allCountries)
    })
  }, [])

  const handleFilterChange = (event) => {
    setFilter(event.target.value)
    // a new search closes the country that was opened
    setSelectedCountry(null)
  }

  if (countries === null) {
    return <div>Loading countries...</div>
  }

  const matchingCountries = countries.filter((country) =>
    country.name.common.toLowerCase().includes(filter.toLowerCase())
  )
  const countriesToShow = selectedCountry
    ? [selectedCountry]
    : matchingCountries

  return (
    <div>
      <div>
        find countries <input value={filter} onChange={handleFilterChange} />
      </div>
      {filter !== '' && (
        <Countries countries={countriesToShow} onShow={setSelectedCountry} />
      )}
    </div>
  )
}

export default App
