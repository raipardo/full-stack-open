import Weather from './Weather'

const Country = (props) => {
  const country = props.country

  // a few places, like Antarctica, have no capital or no languages
  const capitals = country.capital ?? ['none']
  // languages is an object like { fra: 'French' }, so take its values
  const languages = Object.values(country.languages ?? {})

  return (
    <div>
      <h1>{country.name.common}</h1>
      <div>Capital {capitals.join(', ')}</div>
      <div>Area {country.area}</div>
      <h2>Languages</h2>
      <ul>
        {languages.map((language) => (
          <li key={language}>{language}</li>
        ))}
      </ul>
      <img src={country.flags.png} alt={country.flags.alt} />
      {/* the key gives every country its own, fresh Weather component */}
      {country.capitalInfo?.latlng && (
        <Weather key={country.cca3} country={country} />
      )}
    </div>
  )
}

export default Country
