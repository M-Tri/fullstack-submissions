const dummy = (blogs) => {
  return 1
}

const totalLikes = (blogs) => {
  const countLikes = (sum, item) => {
    return sum + item.likes
  }

  return blogs.reduce(countLikes, 0)
}

const favoriteBlog = (blogs) => {
  if (blogs.length === 0) {
    return null
  }
  let favoriteBlog = blogs[0]
  for (const blog of blogs) {
    if (blog.likes > favoriteBlog.likes) {
      favoriteBlog = blog
    }
  }

  return favoriteBlog
}

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog
}