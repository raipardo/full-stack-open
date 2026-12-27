import { useState, useEffect, useRef } from 'react'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import Notification from './components/Notification'
import Togglable from './components/Togglable'
import blogService from './services/blogs'
import loginService from './services/login'

// the author is not required, so it can be missing
const titleAndAuthor = (blog) =>
  blog.author ? `${blog.title} by ${blog.author}` : blog.title

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)
  const blogFormRef = useRef()

  useEffect(() => {
    blogService.getAll().then(blogs =>
      setBlogs( blogs )
    )
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    if (loggedUserJSON) {
      const user = JSON.parse(loggedUserJSON)
      blogService.setToken(user.token)
      setUser(user)
    }
  }, [])

  // take the message away again after 5 seconds
  useEffect(() => {
    if (notification === null) {
      return
    }

    const timer = setTimeout(() => setNotification(null), 5000)
    // a new message stops the timer of the old one
    return () => clearTimeout(timer)
  }, [notification])

  const showNotification = (message, type) => {
    setNotification({ message, type })
  }

  const handleLogin = async (event) => {
    event.preventDefault()

    try {
      const user = await loginService.login({ username, password })
      window.localStorage.setItem('loggedBlogappUser', JSON.stringify(user))
      blogService.setToken(user.token)
      setUser(user)
      setUsername('')
      setPassword('')
      setNotification(null)
    } catch (error) {
      const message = error.response?.status === 401
        ? 'wrong username or password'
        : `login failed: ${error.response?.data?.error ?? error.message}`
      showNotification(message, 'error')
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    blogService.setToken(null)
    setUser(null)
  }

  // tells the form with true or false if the blog was created
  const addBlog = async (blogObject) => {
    try {
      const newBlog = await blogService.create(blogObject)
      // the backend answers only with the id of the creator, and that is us
      const creator = { id: newBlog.user, username: user.username, name: user.name }
      setBlogs(blogs.concat({ ...newBlog, user: creator }))
      blogFormRef.current.hide()

      showNotification(`a new blog ${titleAndAuthor(newBlog)} added`, 'success')
      return true
    } catch (error) {
      showNotification(`adding the blog failed: ${error.response?.data?.error ?? error.message}`, 'error')
      return false
    }
  }

  const likeBlog = async (blog) => {
    try {
      // the backend replaces the whole blog, so it needs all fields
      const updatedBlog = await blogService.update(blog.id, {
        user: blog.user?.id,
        likes: blog.likes + 1,
        author: blog.author,
        title: blog.title,
        url: blog.url
      })
      setBlogs(current => current.map(b => b.id === updatedBlog.id ? updatedBlog : b))
    } catch (error) {
      showNotification(`liking the blog failed: ${error.response?.data?.error ?? error.message}`, 'error')
    }
  }

  const removeBlog = async (blog) => {
    if (!window.confirm(`Remove blog ${titleAndAuthor(blog)}`)) {
      return
    }

    try {
      await blogService.remove(blog.id)
      setBlogs(current => current.filter(b => b.id !== blog.id))
      showNotification(`removed ${titleAndAuthor(blog)}`, 'success')
    } catch (error) {
      showNotification(`removing the blog failed: ${error.response?.data?.error ?? error.message}`, 'error')
    }
  }

  if (user === null) {
    return (
      <div>
        <h2>log in to application</h2>
        <Notification notification={notification} />
        <form onSubmit={handleLogin}>
          <div>
            <label>
              username
              <input
                type="text"
                value={username}
                onChange={({ target }) => setUsername(target.value)}
              />
            </label>
          </div>
          <div>
            <label>
              password
              <input
                type="password"
                value={password}
                onChange={({ target }) => setPassword(target.value)}
              />
            </label>
          </div>
          <button type="submit">login</button>
        </form>
      </div>
    )
  }

  // sort changes the list itself, so it gets a copy of the state
  const blogsByLikes = [...blogs].sort((a, b) => b.likes - a.likes)

  return (
    <div>
      <h2>blogs</h2>
      <Notification notification={notification} />
      <p>
        {user.name} logged in
        <button onClick={handleLogout}>logout</button>
      </p>

      <Togglable buttonLabel="create new blog" ref={blogFormRef}>
        <BlogForm createBlog={addBlog} />
      </Togglable>

      {blogsByLikes.map(blog =>
        <Blog
          key={blog.id}
          blog={blog}
          likeBlog={likeBlog}
          removeBlog={removeBlog}
          isOwn={blog.user?.username === user.username}
        />
      )}
    </div>
  )
}

export default App
