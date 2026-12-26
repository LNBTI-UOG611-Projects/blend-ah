
import { useState, type FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { registerAccount } from '../services/authService'
import './LoginPage.css'

export default function LoginPage() {
  const { login } = useAuth()

  const [isRegistering, setIsRegistering] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      if (isRegistering) {
        await registerAccount({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
        })

        setSuccess('Account created successfully! Please sign in.')
        setIsRegistering(false)
        setFullName('')
        setPassword('')
      } else {
        await login(email.trim(), password)
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  function switchMode() {
    setIsRegistering(!isRegistering)
    setError('')
    setSuccess('')
    setFullName('')
    setEmail('')
    setPassword('')
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="login-brand-icon">B</div>
          <div>
            <h2>Blend-Ah</h2>
            <span>Developer Portal</span>
          </div>
        </div>

        <div className="login-heading">
          <h1>{isRegistering ? 'Create Account' : 'Welcome back!'}</h1>
          <p>
            {isRegistering
              ? 'Create your account to access the developer portal.'
              : 'Sign in to manage your developer account.'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {isRegistering && (
            <>
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                maxLength={255}
                required
              />
            </>
          )}

          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="password">Password</label>
          <div className="password-field">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              maxLength={72}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {error && <div className="login-error">{error}</div>}
          {success && <div className="login-success">{success}</div>}

          <button className="login-submit" type="submit" disabled={loading}>
            {loading
              ? isRegistering ? 'Creating account...' : 'Signing in...'
              : isRegistering ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p className="register-switch">
          {isRegistering
            ? 'Already have an account? '
            : "Don't have a developer account? "}
          <button type="button" onClick={switchMode}>
            {isRegistering ? 'Sign In' : 'Create Account'}
          </button>
        </p>

        <p className="login-footer">
          Secure access to your Blend-Ah developer workspace.
        </p>
      </div>
    </div>
  )
}
