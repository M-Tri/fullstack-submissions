const { countBy, orderBy, groupBy, mapValues, sumBy } = require('lodash')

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

const mostBlogs = (blogs) => {
  if (blogs.length === 0) {
    return null
  }
  const authorToNumOfBlogs = countBy(blogs, 'author')
  const authorToNumOfBlogsList = Object.entries(authorToNumOfBlogs)
  const sortedBlogs = orderBy(authorToNumOfBlogsList, 1, 'desc')
  const authorMostBlogs = sortedBlogs[0]
  const authorMostBlogsToObject = { 'author': authorMostBlogs[0], 'blogs': authorMostBlogs[1] }
  return authorMostBlogsToObject
}

const mostLikes = (blogs) => {
  if (blogs.length === 0) {
    return null
  }
  const groupedByAuthor = groupBy(blogs, 'author')
  const authorToNumOfLikes = mapValues(groupedByAuthor, group => sumBy(group, 'likes'))
  const authorToNumOfLikesList = Object.entries(authorToNumOfLikes)
  const sortedLikes = orderBy(authorToNumOfLikesList, 1, 'desc')
  const authorMostLikes = sortedLikes[0]
  const authorMostLikesToObject = { 'author': authorMostLikes[0], 'likes': authorMostLikes[1] }
  return authorMostLikesToObject
}

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog,
  mostBlogs,
  mostLikes
}