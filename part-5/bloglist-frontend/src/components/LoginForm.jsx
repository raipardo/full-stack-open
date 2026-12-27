import { useState } from 'react'
import { Button, Stack, TextField } from '@mui/material'

const LoginForm = ({ login }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    login({ username, password })
  }

  return (
    <div>
      <h2>Log in to application</h2>
      <form onSubmit={handleSubmit}>
        <Stack spacing={2} sx={{ maxWidth: 220 }}>
          <TextField
            label="username"
            variant="standard"
            value={username}
            onChange={({ target }) => setUsername(target.value)}
          />
          <TextField
            label="password"
            type="password"
            variant="standard"
            value={password}
            onChange={({ target }) => setPassword(target.value)}
          />
          <Button type="submit" variant="contained" sx={{ alignSelf: 'flex-start' }}>
            login
          </Button>
        </Stack>
      </form>
    </div>
  )
}

export default LoginForm
