import { Outlet, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { LogOut, Search } from 'lucide-react'
import './navBar.css'

const API_URL = 'http://localhost:3000/api'

export function Hade() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [data, setData] = useState({
    id: '',
    name: '',
    img: '',
    email: '',
    date: '',
    day: ''
  })

  useEffect(() => {
    let ignore = false

    async function checkAuth() {
      try {
        const response = await fetch(`${API_URL}/users/check`, {
          method: 'get',
          credentials: 'include'
        })
        const result = await response.json()

        if (ignore) return

        if (response.ok && result.status === true) {
          setData({
            id: result.id,
            name: result.name,
            img: result.img,
            email: result.email,
            day: result.date.toDay,
            date: result.date.localizedDate
          })
        } else {
          navigate('/sign-in', { replace: true })
        }
      } catch {
        if (!ignore) {
          navigate('/sign-in', { replace: true })
        }
      } finally {
        if (!ignore) {
          setCheckingAuth(false)
        }
      }
    }

    checkAuth()

    return () => {
      ignore = true
    }
  }, [navigate])

  async function logoutHandler() {
    try {
      await fetch(`${API_URL}/users/logout`, {
        method: 'post',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: data.id
        })
      })
    } finally {
      navigate('/sign-in', { replace: true })
    }
  }

  return (
    <>
      <header className='nav-bar'>
        <div className='nav-left'>
          <div className='page-title'>
            TO<span className='sub-title'>-DO</span>
          </div>
        </div>

        <div className='nav-middle'>
          <Search className='search-icon' size={18} />
          <input
            className='nav-inp'
            type='search'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Search tasks'
            aria-label='Search tasks'
          />
        </div>

        <div className='nav-right'>
          <div>
            <div className='time-day'>{data.day}</div>
            <div className='time-w'>{data.date}</div>
          </div>
          <button
            className='logout-button'
            type='button'
            onClick={logoutHandler}
            title='Logout'
            aria-label='Logout'
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      {checkingAuth ? (
        <main className='page-loader'>Loading...</main>
      ) : (
        <Outlet context={{ ...data, search }} />
      )}
    </>
  )
}
