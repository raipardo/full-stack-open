import { Link } from 'react-router-dom'
import titleAndAuthor from '../utils/titleAndAuthor'

const BlogList = ({ blogs }) => {
  // sort changes the list itself, so it gets a copy of the state
  const blogsByLikes = [...blogs].sort((a, b) => b.likes - a.likes)

  return (
    <ul>
      {blogsByLikes.map(blog =>
        <li key={blog.id}>
          <Link to={`/blogs/${blog.id}`}>{titleAndAuthor(blog)}</Link>
        </li>
      )}
    </ul>
  )
}

export default BlogList
