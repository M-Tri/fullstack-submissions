const dummy = (blogs) => {
  return 1
}

const totalLikes = (blogs) => {
  const countLikes = (sum, item) => {
    return sum + item.likes
  }

  return blogs.reduce(countLikes, 0)
}

module.exports = {
  dummy,
  totalLikes,
}