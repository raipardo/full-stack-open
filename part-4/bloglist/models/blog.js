const mongoose = require('mongoose')

const blogSchema = mongoose.Schema({
  title: { type: String, required: true },
  author: String,
  url: { type: String, required: true },
  // used when a blog is sent without likes
  likes: { type: Number, default: 0 },
  // the id of the user who added the blog
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
})

// how a blog looks as JSON: id instead of _id, and no __v
blogSchema.set('toJSON', {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString()
    delete returnedObject._id
    delete returnedObject.__v
  }
})

module.exports = mongoose.model('Blog', blogSchema)
