import { useEffect, useState } from 'react'
import weatherService from '../services/weather'

const Weather = (props) => {
  const [weather, setWeather] = useState(null)
  const [errorMessage, setErrorMessage] = useState(null)

  const [latitude, longitude] = props.country.capitalInfo.latlng

  useEffect(() => {
    weatherService
      .getCurrent(latitude, longitude)
      .then((currentWeather) => {
        setWeather(currentWeather)
      })
      .catch((error) => {
        // 401 means the API key is missing, wrong or not active yet
        if (error.response?.status === 401) {
          setErrorMessage('The weather service did not accept the API key')
        } else {
          setErrorMessage('Could not load the weather')
        }
      })
  }, [latitude, longitude])

  return (
    <div>
      <h2>Weather in {props.country.capital[0]}</h2>
      {errorMessage && <div>{errorMessage}</div>}
      {weather && (
        <div>
          <div>Temperature {weather.main.temp} Celsius</div>
          <img
            src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
            alt={weather.weather[0].description}
          />
          <div>Wind {weather.wind.speed} m/s</div>
        </div>
      )}
    </div>
  )
}

export default Weather
