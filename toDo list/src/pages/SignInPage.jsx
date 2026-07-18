import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import './SignInPage.css'

const API_URL = 'http://localhost:3000/api'

export function SignInPage() {
  const navigate = useNavigate()
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  async function submitHandler(e) {
    e.preventDefault()
    setLoading(true)
    setErrors({})

    try {
      const response = await fetch(`${API_URL}/users/login`, {
        method: 'post',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userName,
          password
        })
      })
      const result = await response.json()

      if (response.ok && result.status === true) {
        navigate('/p/home', { replace: true })
      } else {
        setErrors(result.err || { err: 'Login failed' })
      }
    } catch {
      setErrors({ err: 'Could not connect to the server' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className='sign-in' onSubmit={submitHandler}>
      <h1 className='titel'>Sign In</h1>
      <div>
        <label htmlFor='user-name'>User Name</label>
        <input
          className='inp'
          type='text'
          placeholder='Enter User Name'
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          id='user-name'
          required
        />
        <div className='err-message'>{errors.userName}</div>
      </div>
      <div>
        <label htmlFor='password'>Password</label>
        <input
          className='inp'
          type='password'
          placeholder='Enter Password'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          id='password'
          required
        />
        <div className='err-message'>{errors.password}</div>
      </div>
      <div className='err-message'>{errors.err}</div>
      <button className='sign-button' type='submit' disabled={loading}>
        {loading ? 'Logging in' : 'Login'}
      </button>
      <div>
        Do not have account <Link to='/'>Sign Up</Link>
      </div>
    </form>
  )
}
