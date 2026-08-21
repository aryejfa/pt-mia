import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { app } from '../src/app.js'
import { pool } from '../src/config/database.js'

let server
let baseUrl

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      baseUrl = `http://127.0.0.1:${port}`
      resolve()
    })
  })
})

after(async () => {
  await new Promise((resolve) => server.close(resolve))
  await pool.end()
})

test('health endpoint returns success and the mandatory response header', async () => {
  const response = await fetch(`${baseUrl}/api/health`)
  const body = await response.json()

  assert.equal(response.status, 200)
  assert.equal(response.headers.get('x-test-header'), 'ayylmao')
  assert.deepEqual(body, { success: true, data: { status: 'ok' } })
})

test('successful CORS preflight also carries the mandatory response header', async () => {
  const response = await fetch(`${baseUrl}/api/movies/search`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'http://localhost:8080',
      'Access-Control-Request-Method': 'GET'
    }
  })

  assert.equal(response.status, 204)
  assert.equal(response.headers.get('x-test-header'), 'ayylmao')
})

test('protected movie endpoints reject a missing JWT', async () => {
  const response = await fetch(`${baseUrl}/api/movies/search?q=batman&page=1`)
  const body = await response.json()

  assert.equal(response.status, 401)
  assert.equal(body.success, false)
  assert.equal(body.error.code, 'UNAUTHORIZED')
})

test('unknown API routes return a controlled JSON error', async () => {
  const response = await fetch(`${baseUrl}/api/does-not-exist`)
  const body = await response.json()

  assert.equal(response.status, 404)
  assert.equal(body.success, false)
  assert.equal(body.error.code, 'NOT_FOUND')
})
