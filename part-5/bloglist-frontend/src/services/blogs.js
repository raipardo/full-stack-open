import axios from 'axios'
const baseUrl = '/api/blogs'

let token = null

const setToken = (newToken) => {
  token = newToken
}

// the backend needs the token to know who is logged in
const withToken = () => ({
  headers: { Authorization: `Bearer ${token}` }
})

const getAll = () => {
  const request = axios.get(baseUrl)
  return request.then(response => response.data)
}

const create = async (newBlog) => {
  const response = await axios.post(baseUrl, newBlog, withToken())
  return response.data
}

const update = async (id, updatedBlog) => {
  const response = await axios.put(`${baseUrl}/${id}`, updatedBlog, withToken())
  return response.data
}

const remove = async (id) => {
  await axios.delete(`${baseUrl}/${id}`, withToken())
}

export default { getAll, create, update, remove, setToken }
