import { Button, Card, CardContent, Link, Stack, Typography } from '@mui/material'

const Blog = ({ blog, user, likeBlog, removeBlog }) => {
  // a visitor has no user, and an old blog has no creator
  const isOwn = user !== null && blog.user?.username === user.username

  return (
    <Card component="article">
      {/* a long url goes on in the next line instead of out of the card */}
      <CardContent sx={{ overflowWrap: 'break-word' }}>
        <Typography variant="h5" component="h2" gutterBottom>
          {blog.title}
        </Typography>
        {blog.author && (
          <Typography sx={{ color: 'text.secondary' }}>by {blog.author}</Typography>
        )}
        <Link href={blog.url}>{blog.url}</Link>
        {blog.user && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Added by {blog.user.name}
          </Typography>
        )}
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', marginTop: 1 }}>
          <Typography>
            {blog.likes} {blog.likes === 1 ? 'like' : 'likes'}
          </Typography>
          {user !== null && (
            <Button variant="outlined" size="small" onClick={() => likeBlog(blog)}>
              like
            </Button>
          )}
          {isOwn && (
            <Button variant="outlined" size="small" color="error" onClick={() => removeBlog(blog)}>
              remove
            </Button>
          )}
        </Stack>
      </CardContent>
    </Card>
  )
}

export default Blog
