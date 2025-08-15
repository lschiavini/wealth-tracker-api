import router from '@adonisjs/core/services/router'
import { HttpContext } from '@adonisjs/core/http'
import { middleware } from '#start/kernel'
import User from '#models/user'
import db from '@adonisjs/lucid/services/db'

// Your existing test routes...
router.get('/', async () => {
  return { message: 'Wealth Tracker API is running!' }
})

router.get('/test-db', async () => {
  try {
    const result = await db.rawQuery('SELECT NOW() as current_time, version() as pg_version')
    return {
      success: true,
      connected: true,
      time: result.rows[0].current_time,
      postgres_version: result.rows[0].pg_version
    }
  } catch (error) {
    return {
      success: false,
      connected: false,
      error: error.message
    }
  }
})

// Google OAuth routes
router.get('/auth/google', async ({ ally }: HttpContext) => {
  return ally.use('google').redirect()
})

router.get('/auth/google/callback', async ({ ally, response }: HttpContext) => {
  try {
    const google = ally.use('google')

    if (google.accessDenied()) {
      return response.badRequest('Access denied')
    }

    if (google.stateMisMatch()) {
      return response.badRequest('State mismatch')
    }

    if (google.hasError()) {
      return response.badRequest(google.getError())
    }

    const googleUser = await google.user()

    // Find or create user
    let user = await User.query()
      .where('googleId', googleUser.id)
      .orWhere('email', googleUser.email!)
      .first()

    if (!user) {
      user = await User.create({
        email: googleUser.email!,
        fullName: googleUser.name,
        googleId: googleUser.id,
        avatarUrl: googleUser.avatarUrl,
        password: 'google-oauth',
      })
    } else if (!user.googleId) {
      user.googleId = googleUser.id
      user.avatarUrl = googleUser.avatarUrl
      user.fullName = user.fullName || googleUser.name
      await user.save()
    }

    // Generate access token
    const accessToken = await User.accessTokens.create(user, ['*'], {
      expiresIn: '15 minutes' // Short-lived access token
    })

    const refreshToken = await User.accessTokens.create(user, ['refresh'], {
      expiresIn: '7 days' // Long-lived refresh token
    })

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000'
    return response.redirect(`${frontendUrl}/auth/callback?token=${accessToken.value!.release()}&refresh_token=${refreshToken.value!.release()}`)

  } catch (error) {
    console.error('Google auth error:', error)
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000'
    return response.redirect(`${frontendUrl}/auth/callback?error=${encodeURIComponent(error.message)}`)
  }
})

router.post('/auth/refresh', async ({ request, response }: HttpContext) => {
  try {
    const refreshToken = request.input('refresh_token')

    // Verify refresh token
    const tokenRecord = await User.accessTokens.verify(refreshToken)
    if (!tokenRecord || !tokenRecord.abilities.includes('refresh')) {
      return response.unauthorized({ error: 'Invalid refresh token' })
    }

    const user = await User.find(tokenRecord.tokenableId)
    if (!user) {
      return response.unauthorized({ error: 'User not found' })
    }

    // Generate new access token
    const newAccessToken = await User.accessTokens.create(user, ['*'], {
      expiresIn: '15 minutes'
    })

    return response.ok({
      access_token: newAccessToken.value!.release(),
      token_type: 'bearer',
      expires_in: 15 * 60 // 15 minutes in seconds
    })

  } catch (error) {
    return response.unauthorized({ error: 'Invalid refresh token' })
  }
})


// Protected route example
router.get('/me', async ({ auth }: HttpContext) => {
  await auth.authenticate()
  return {
    id: auth.user.id,
    fullName: auth.user.fullName,
    avatarUrl: auth.user.avatarUrl,
  }
}).use(middleware.auth())

router.post('/logout', async ({ auth, response }: HttpContext) => {
  try {
    await auth.authenticate()
    await auth.user!.currentAccessToken.delete()
    return response.ok({ message: 'Logged out successfully' })
  } catch (error) {
    return response.ok({ message: 'Already logged out' })
  }
}).use(middleware.auth())
