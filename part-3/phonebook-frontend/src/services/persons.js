import axios from 'axios'

const baseUrl = 'http://localhost:3001/api/persons'

const getAll = () => {
  return axios.get(baseUrl).then((response) => response.data)
}

const create = (newPerson) => {
  return axios.post(baseUrl, newPerson).then((response) => response.data)
}

const update = (id, changedPerson) => {
  return axios
    .put(`${baseUrl}/${id}`, changedPerson)
    .then((response) => response.data)
}

// "delete" is a reserved word in JavaScript, so this one is called remove
const remove = (id) => {
  return axios.delete(`${baseUrl}/${id}`)
}

export default { getAll, create, update, remove }
