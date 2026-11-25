const assert = require('node:assert')
const { describe, test, after, beforeEach, before } = require('node:test')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const helper = require('./test_helper')
const Blog = require('../models/blog')

const api = supertest(app)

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

//Command: npm test -- --test-name-pattern="create a new post" tests/blog_api.test.js
describe('verify POST request', () => {
  beforeEach(async () => {
    await Blog.deleteMany({})
  })

  test('create a new post', async () => {
    await api
      .post('/api/blogs')
      .send(helper.initialBlogs[0])
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body.length, 1)
    assert.deepStrictEqual(response.body[0], helper.blogsAsJSON(helper.initialBlogs)[0])
  })
})

//Command: npm test -- --test-name-pattern="verify default value for the likes property" tests/blog_api.test.js
describe('verify default value for the likes property', () => {
  beforeEach(async () => {
    await Blog.deleteMany({})
  })

  test('create a new post', async () => {
    await api
      .post('/api/blogs')
      .send(helper.blogWithNoLikes[0])
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body.length, 1)
    assert.deepStrictEqual(response.body[0].likes, 0)
  })
})

after(async () => {
  await mongoose.connection.close()
})