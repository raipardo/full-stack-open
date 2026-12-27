import { Link } from 'react-router-dom'
import { AppBar, Button, Toolbar, Typography } from '@mui/material'

const NavBar = ({ user, handleLogout }) => (
  <AppBar position="static" sx={{ marginTop: 1, marginBottom: 2 }}>
    {/* on a phone there is not enough space for one line */}
    <Toolbar component="nav" sx={{ flexWrap: 'wrap' }}>
      <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
        Blog App
      </Typography>
      {user !== null && (
        <Typography variant="body2" sx={{ marginRight: 1 }}>
          {user.name} logged in
        </Typography>
      )}
      {/* component={Link} makes a link that looks like a button */}
      <Button color="inherit" component={Link} to="/">blogs</Button>
      {user === null && (
        <Button color="inherit" component={Link} to="/login">login</Button>
      )}
      {user !== null && (
        <>
          <Button color="inherit" component={Link} to="/create">new blog</Button>
          <Button color="inherit" onClick={handleLogout}>logout</Button>
        </>
      )}
    </Toolbar>
  </AppBar>
)

export default NavBar
