const assert = require('node:assert')
const { describe, test, after, beforeEach, before } = require('node:test')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const helper = require('./test_helper')
const Blog = require('../models/blog')
const User = require('../models/user')

const api = supertest(app)

//Command: npm test -- --test-name-pattern="verify blogs number and id property uniqueness" tests/blog_api.test.js
describe('verify blogs number and id property uniqueness', () => {
    beforeEach(async () => {
    await Blog.deleteMany({})
    await Blog.insertMany(helper.initialBlogs)
  })

  test('blogs are returned as json', async () => {
    await api
      .get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)
  })

  test('all blogs are returned', async () => {
    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body.length, helper.initialBlogs.length)
  })

  test('unique identifier property of the blog posts is named id', async () => {
    const response = await api.get('/api/blogs')
    for (const blog of response.body) {
      assert.ok(blog.id)
      assert.ok(!('_id' in blog))
    }
  })
})

//Command: npm test -- --test-name-pattern="create a new post blog" tests/blog_api.test.js
describe('verify POST request', () => {
  let token = null
  let user = null

  beforeEach(async () => {
    await Blog.deleteMany({})
    await User.deleteMany({})
    
    const credentials = { username: 'sab', password: 'passme' }
    user = await helper.createUser(credentials.username, credentials.password)
    token = await helper.getToken(credentials.username, credentials.password)
  })

  test('create a new post blog', async () => {
    await api
      .post('/api/blogs')
      .send(helper.blogWithoutUser[0])
      .set('Authorization', `Bearer ${token}`)
      .expect(201)
      .expect('Content-Type', /application\/json/)
    
    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body.length, 1)
    const { id, user: returnedUser, ...blogProperties } = response.body[0]
    assert.strictEqual(returnedUser.id, user.id)
    assert.deepStrictEqual(blogProperties, helper.blogWithoutUser[0])
    assert.strictEqual(returnedUser.id, user.id)
  })
})

//Command: npm test -- --test-name-pattern="verify default value for the likes property" tests/blog_api.test.js
describe('verify default value for the likes property', () => {
  let token = null
  let user = null

  beforeEach(async () => {
    await Blog.deleteMany({})
    await User.deleteMany({})
    
    const credentials = { username: 'sab', password: 'passme' }
    user = await helper.createUser(credentials.username, credentials.password)
    token = await helper.getToken(credentials.username, credentials.password)
  })

  test('create a new post with no like', async () => {
    await api
      .post('/api/blogs')
      .send(helper.blogWithNoLikes[0])
      .set('Authorization', `Bearer ${token}`)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body.length, 1)
    assert.deepStrictEqual(response.body[0].likes, 0)
  })

  test('adding a blog fails with the proper status code 401 Unauthorized if a token is not provided', async () => {
    await api
      .post('/api/blogs')
      .send(helper.blogWithNoLikes[0])
      .expect(401)
      .expect('Content-Type', /application\/json/)
  })

})

//Command: npm test -- --test-name-pattern="verify response for a missing title or an url properties" tests/blog_api.test.js
describe('verify response for a missing title or an url properties', () => {
  let token = null
  let user = null
  
  beforeEach(async () => {
    await Blog.deleteMany({})
    await User.deleteMany({})
    
    const credentials = { username: 'sab', password: 'passme' }
    user = await helper.createUser(credentials.username, credentials.password)
    token = await helper.getToken(credentials.username, credentials.password)
  })

  test('create a new post with no title', async () => {
    await api
      .post('/api/blogs')
      .send(helper.blogWithNoTitle[0])
      .set('Authorization', `Bearer ${token}`)
      .expect(400)
      .expect('Content-Type', /application\/json/)
  })

  test('create a new post with empty title', async () => {
    await api
      .post('/api/blogs')
      .send(helper.blogWithEmptyTitle[0])
      .set('Authorization', `Bearer ${token}`)
      .expect(400)
      .expect('Content-Type', /application\/json/)
  })

  test('create a new post with no url', async () => {
    await api
      .post('/api/blogs')
      .send(helper.blogWithNoUrl[0])
      .set('Authorization', `Bearer ${token}`)
      .expect(400)
      .expect('Content-Type', /application\/json/)
  })

  test('create a new post with empty url', async () => {
    await api
      .post('/api/blogs')
      .send(helper.blogWithEmptyUrl[0])
      .set('Authorization', `Bearer ${token}`)
      .expect(400)
      .expect('Content-Type', /application\/json/)
  })
})

//Command: npm test -- --test-name-pattern="deletion of a blog" tests/blog_api.test.js
describe('deletion of a blog', () => {
  let token = null
  let user = null

  beforeEach(async () => {
    await Blog.deleteMany({})
    await User.deleteMany({})

    const credentials = { username: 'sab', password: 'passme' }
    user = await helper.createUser(credentials.username, credentials.password)
    token = await helper.getToken(credentials.username, credentials.password)
    const blogs = helper.initialBlogs.map(blog => ({ ...blog, user: user._id }))
    await Blog.insertMany(blogs)
  })

  test('verify selected blog is deleted', async () => {
    await api
      .delete(`/api/blogs/${helper.initialBlogs[0]._id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204)

    const blogs = await Blog.find({})
    assert.strictEqual(blogs.length, helper.initialBlogs.length - 1)
    const blogDeleted = await Blog.findById(helper.initialBlogs[0]._id)
    assert.strictEqual(blogDeleted, null)
  })
})

//Command: npm test -- --test-name-pattern="update an individual blog" tests/blog_api.test.js
describe('update an individual blog', () => {
  let token = null
  let user = null

  beforeEach(async () => {
    await Blog.deleteMany({})
    await User.deleteMany({})

    const credentials = { username: 'sab', password: 'passme' }
    user = await helper.createUser(credentials.username, credentials.password)
    token = await helper.getToken(credentials.username, credentials.password)
    const blogs = helper.initialBlogs.map(blog => ({ ...blog, user: user._id }))
    await Blog.insertMany(blogs)
  })

  test("verify blog is updated", async () => {
    const blog =  ({ ...helper.initialBlogs[0], title : "newTitleForTesting", likes: 42})

    await api
      .put(`/api/blogs/${helper.initialBlogs[0]._id}`)
      .send(blog)
      .set('Authorization', `Bearer ${token}`)
      .expect(200)

    const blogUpdated = await Blog.findById(helper.initialBlogs[0]._id)
    assert.strictEqual(blogUpdated.likes, 42)
    assert.strictEqual(blogUpdated.title, "newTitleForTesting")
  })
})

after(async () => {
  await mongoose.connection.close()
})