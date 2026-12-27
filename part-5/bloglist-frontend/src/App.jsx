import { useState, useEffect, useRef } from 'react'
import { Routes, Route, Link, Navigate, useMatch, useNavigate } from 'react-router-dom'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import BlogList from './components/BlogList'
import LoginForm from './components/LoginForm'
import Notification from './components/Notification'
import Togglable from './components/Togglable'
import blogService from './services/blogs'
import loginService from './services/login'
import titleAndAuthor from './utils/titleAndAuthor'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)
  const blogFormRef = useRef()
  const navigate = useNavigate()
  const match = useMatch('/blogs/:id')

  useEffect(() => {
    blogService.getAll().then(blogs => {
      setBlogs(blogs)
      setLoaded(true)
    })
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

  const login = async (credentials) => {
    try {
      const user = await loginService.login(credentials)
      window.localStorage.setItem('loggedBlogappUser', JSON.stringify(user))
      blogService.setToken(user.token)
      setUser(user)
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
    navigate('/')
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
      navigate('/')
      setBlogs(current => current.filter(b => b.id !== blog.id))
      showNotification(`removed ${titleAndAuthor(blog)}`, 'success')
    } catch (error) {
      showNotification(`removing the blog failed: ${error.response?.data?.error ?? error.message}`, 'error')
    }
  }

  // the id in the address says which blog to show
  // there is no blog as long as the list is loading, or if the id is wrong
  const blog = match ? blogs.find(b => b.id === match.params.id) : undefined

  const padding = { padding: 5 }

  return (
    <div>
      <nav>
        <Link style={padding} to="/">blogs</Link>
        {user === null && <Link style={padding} to="/login">login</Link>}
        {user !== null && (
          <span>
            {user.name} logged in
            <button onClick={handleLogout}>logout</button>
          </span>
        )}
      </nav>

      <Notification notification={notification} />

      <Routes>
        <Route path="/" element={
          <div>
            <h2>blogs</h2>
            {user !== null && (
              <Togglable buttonLabel="create new blog" ref={blogFormRef}>
                <BlogForm createBlog={addBlog} />
              </Togglable>
            )}
            <BlogList blogs={blogs} />
          </div>
        } />
        <Route path="/blogs/:id" element={
          blog
            ? <Blog blog={blog} user={user} likeBlog={likeBlog} removeBlog={removeBlog} />
            : <p>{loaded ? 'blog not found' : 'loading...'}</p>
        } />
        {/* after the login there is nothing to do here, so go to the blogs */}
        <Route path="/login" element={
          user === null ? <LoginForm login={login} /> : <Navigate to="/" replace />
        } />
      </Routes>
    </div>
  )
}

export default App
