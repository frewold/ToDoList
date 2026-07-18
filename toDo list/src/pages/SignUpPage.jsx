import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import './SignUpPage.css'

const API_URL = 'http://localhost:3000/api'

export function SignUpPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState({
    name: '',
    userName: '',
    email: '',
    password: '',
    confirmPassword: '',
    file: null
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const [previewUrl, setPreviewUrl] = useState('profile.png')

  useEffect(() => {
    if (!user.file) {
      setPreviewUrl('profile.png')
      return undefined
    }

    const nextPreviewUrl = URL.createObjectURL(user.file)
    setPreviewUrl(nextPreviewUrl)

    return () => URL.revokeObjectURL(nextPreviewUrl)
  }, [user.file])

  async function submitHandler(e) {
    e.preventDefault()

    if (user.password !== user.confirmPassword) {
      setErrors({ password: 'passwords do not match' })
      return
    }

    setLoading(true)
    setErrors({})

    const formData = new FormData()
    formData.append('name', user.name)
    formData.append('userName', user.userName)
    formData.append('email', user.email)
    formData.append('password', user.password)

    if (user.file) {
      formData.append('image', user.file)
    }

    try {
      const response = await fetch(`${API_URL}/users/register`, {
        method: 'post',
        credentials: 'include',
        body: formData
      })
      const result = await response.json()

      if (response.ok && result.status === true) {
        navigate('/p/home', { replace: true })
      } else {
        setErrors(result.err || { err: 'Registration failed' })
      }
    } catch {
      setErrors({ err: 'Could not connect to the server' })
    } finally {
      setLoading(false)
    }
  }

  function inpHandler(e) {
    const { id, value, files } = e.target
    const fieldMap = {
      name: 'name',
      'user-name': 'userName',
      email: 'email',
      password: 'password',
      'confirm-password': 'confirmPassword'
    }

    if (id === 'fileInput') {
      setUser((current) => ({
        ...current,
        file: files[0] || null
      }))
      return
    }

    setUser((current) => ({
      ...current,
      [fieldMap[id]]: value
    }))
  }

  return (
    <form className='sign-up' onSubmit={submitHandler}>
      <h1>Sign Up</h1>
      <div className='profile-upload'>
        <label htmlFor='fileInput'>
          <img id='profilePreview' src={previewUrl} alt='Profile' />
        </label>
        <input type='file' id='fileInput' accept='image/*' onChange={inpHandler} name='profile' />
      </div>
      <div>
        <label htmlFor='name'>Full Name</label>
        <input
          onChange={inpHandler}
          value={user.name}
          className='inp'
          type='text'
          id='name'
          required
        />
        <div className='err-message'>{errors.name}</div>
      </div>
      <div>
        <label htmlFor='user-name'>User Name</label>
        <input
          onChange={inpHandler}
          value={user.userName}
          className='inp'
          type='text'
          id='user-name'
          required
        />
        <div className='err-message'>{errors.userName}</div>
      </div>
      <div>
        <label htmlFor='email'>Email</label>
        <input
          onChange={inpHandler}
          value={user.email}
          className='inp'
          type='email'
          id='email'
          required
        />
        <div className='err-message'>{errors.email}</div>
      </div>
      <div>
        <label htmlFor='password'>Password</label>
        <input
          onChange={inpHandler}
          value={user.password}
          className='inp'
          type='password'
          id='password'
          required
        />
        <div className='err-message'>{errors.password}</div>
      </div>
      <div>
        <label htmlFor='confirm-password'>Confirm Password</label>
        <input
          onChange={inpHandler}
          value={user.confirmPassword}
          className='inp'
          type='password'
          id='confirm-password'
          required
        />
      </div>
      <div className='err-message'>{errors.err}</div>
      <button className='register' type='submit' disabled={loading}>
        {loading ? 'Registering' : 'Register'}
      </button>
      <div>
        Already have account? <Link to='/sign-in'>Sign in</Link>
      </div>
    </form>
  )
}
