import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { findUserByEmail } from '../repositories/userRepository.js'
import { HttpError } from '../utils/httpError.js'

export async function login(request, response) {
  const email = String(request.body?.email || '').trim().toLowerCase()
  const password = String(request.body?.password || '')

  if (!email || !password) {
    throw new HttpError(400, 'Email and password are required.', 'VALIDATION_ERROR')
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    throw new HttpError(400, 'Enter a valid email address.', 'VALIDATION_ERROR')
  }

  const user = await findUserByEmail(email)
  const validPassword = user && (await bcrypt.compare(password, user.password_hash))
  if (!validPassword) {
    throw new HttpError(401, 'Email or password is incorrect.', 'INVALID_CREDENTIALS')
  }

  const token = jwt.sign({ email: user.email }, env.jwtSecret, {
    subject: String(user.id),
    expiresIn: env.jwtExpiresIn
  })

  response.json({ success: true, data: { token, user: { id: user.id, email: user.email } } })
}
