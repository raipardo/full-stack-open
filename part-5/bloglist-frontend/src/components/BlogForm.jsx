import { useState } from 'react'
import { Button, Stack, TextField } from '@mui/material'

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const addBlog = (event) => {
    event.preventDefault()
    createBlog({ title, author, url })
  }

  return (
    <div>
      <h2>create new</h2>
      <form onSubmit={addBlog}>
        <Stack spacing={2} sx={{ maxWidth: 380 }}>
          <TextField
            label="title"
            size="small"
            value={title}
            onChange={({ target }) => setTitle(target.value)}
          />
          <TextField
            label="author"
            size="small"
            value={author}
            onChange={({ target }) => setAuthor(target.value)}
          />
          <TextField
            label="url"
            size="small"
            value={url}
            onChange={({ target }) => setUrl(target.value)}
          />
          <Button type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>
            create
          </Button>
        </Stack>
      </form>
    </div>
  )
}

export default BlogForm
