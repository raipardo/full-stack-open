import axios from 'axios'

const baseUrl = 'https://api.openweathermap.org/data/2.5/weather'

// the key comes from the .env file, which git ignores
const apiKey = import.meta.env.VITE_WEATHER_KEY

const getCurrent = (latitude, longitude) => {
  return axios
    .get(baseUrl, {
      // metric means Celsius and meters per second
      params: { lat: latitude, lon: longitude, units: 'metric', appid: apiKey }
    })
    .then((response) => response.data)
}

export default { getCurrent }
