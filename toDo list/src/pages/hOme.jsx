import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { CheckCircle2, Circle, Plus, RefreshCcw, Trash2 } from 'lucide-react'
import './hOme.css'

const API_URL = 'http://localhost:3000/api'

function getDefaultDate() {
  const date = new Date()
  date.setDate(date.getDate() + 7)
  return date.toISOString().slice(0, 10)
}

function getEmptyTask() {
  return {
    title: '',
    discription: '',
    priority: 'moderate',
    date: getDefaultDate()
  }
}

function getErrorMessage(err) {
  if (!err) return 'Something went wrong'
  if (typeof err === 'string') return err

  const firstMessage = Object.values(err).find(Boolean)
  return firstMessage || 'Something went wrong'
}

function formatDate(value) {
  if (!value) return 'No due date'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'No due date'

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(date)
}

function getPriorityLabel(priority) {
  const labels = {
    heigh: 'High',
    moderate: 'Moderate',
    light: 'Light'
  }

  return labels[priority] || priority
}

function getStatusLabel(status) {
  return status === 'complited' ? 'Completed' : 'Pending'
}

export function HomePage() {
  const data = useOutletContext()
  const navigate = useNavigate()
  const [tasks, setTasks] = useState([])
  const [task, setTask] = useState(getEmptyTask)
  const [fieldErrors, setFieldErrors] = useState({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const apiRequest = useCallback(async (path, options = {}) => {
    const response = await fetch(`${API_URL}${path}`, {
      credentials: 'include',
      ...options
    })
    const result = await response.json().catch(() => ({}))

    if (response.status === 401) {
      navigate('/sign-in', { replace: true })
      throw new Error('Session expired')
    }

    if (!response.ok || result.status === false) {
      const error = new Error(getErrorMessage(result.err))
      error.payload = result.err
      throw error
    }

    return result
  }, [navigate])

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    setMessage('')

    try {
      const result = await apiRequest('/tasks')
      setTasks(result.tasks || [])
    } catch (error) {
      if (error.message !== 'Session expired') {
        setMessage(error.message)
      }
    } finally {
      setLoading(false)
    }
  }, [apiRequest])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const filteredTasks = useMemo(() => {
    const query = (data.search || '').trim().toLowerCase()
    if (!query) return tasks

    return tasks.filter((item) => {
      return [item.title, item.discription, item.priority, item.status]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query))
    })
  }, [data.search, tasks])

  const completedCount = tasks.filter((item) => item.status === 'complited').length
  const pendingCount = tasks.length - completedCount

  function inputHandler(e) {
    const { name, value } = e.target
    setTask((current) => ({
      ...current,
      [name]: value
    }))
  }

  async function submitHandler(e) {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    setFieldErrors({})

    try {
      const result = await apiRequest('/tasks', {
        method: 'post',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...task,
          title: task.title.trim(),
          discription: task.discription.trim(),
          status: 'pending'
        })
      })

      setTasks((current) => [result.task, ...current])
      setTask(getEmptyTask())
      setMessage('Task added')
    } catch (error) {
      setFieldErrors(error.payload || {})
      if (error.message !== 'Session expired') {
        setMessage(error.message)
      }
    } finally {
      setSaving(false)
    }
  }

  async function toggleTask(item) {
    const nextStatus = item.status === 'complited' ? 'pending' : 'complited'
    setMessage('')

    try {
      const result = await apiRequest(`/tasks/${item._id}`, {
        method: 'patch',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: nextStatus })
      })

      setTasks((current) => current.map((entry) => {
        return entry._id === item._id ? result.task : entry
      }))
    } catch (error) {
      if (error.message !== 'Session expired') {
        setMessage(error.message)
      }
    }
  }

  async function deleteTask(id) {
    setMessage('')

    try {
      await apiRequest(`/tasks/${id}`, {
        method: 'delete'
      })
      setTasks((current) => current.filter((item) => item._id !== id))
    } catch (error) {
      if (error.message !== 'Session expired') {
        setMessage(error.message)
      }
    }
  }

  return (
    <div className='home-cont'>
      <aside className='coll-bar'>
        <div className='top-sec'>
          <div className='img-container'>
            <img className='profile' src={data.img} alt='profile' />
          </div>
        </div>
        <div className='middle-container'>
          <p id='name'>{data.name}</p>
          <p id='email'>{data.email}</p>
        </div>
        <div className='task-stats'>
          <div>
            <span>{tasks.length}</span>
            <p>Total</p>
          </div>
          <div>
            <span>{pendingCount}</span>
            <p>Pending</p>
          </div>
          <div>
            <span>{completedCount}</span>
            <p>Done</p>
          </div>
        </div>
      </aside>

      <main className='right-container'>
        <section id='task-left'>
          <div className='task-list-header'>
            <div>
              <p>Today</p>
              <h1>Tasks</h1>
            </div>
            <button
              className='icon-button'
              type='button'
              onClick={fetchTasks}
              title='Refresh tasks'
              aria-label='Refresh tasks'
            >
              <RefreshCcw size={18} />
            </button>
          </div>

          {message && <p className='status-message'>{message}</p>}

          {loading ? (
            <div className='empty-state'>Loading tasks...</div>
          ) : filteredTasks.length > 0 ? (
            <div className='task-list'>
              {filteredTasks.map((item) => (
                <article
                  className={`task-box ${item.status === 'complited' ? 'is-complete' : ''}`}
                  key={item._id}
                >
                  <button
                    className='task-status-button'
                    type='button'
                    onClick={() => toggleTask(item)}
                    title={item.status === 'complited' ? 'Mark pending' : 'Mark complete'}
                    aria-label={item.status === 'complited' ? 'Mark pending' : 'Mark complete'}
                  >
                    {item.status === 'complited' ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                  </button>

                  <div className='task-copy'>
                    <h2>{item.title}</h2>
                    <p>{item.discription}</p>
                    <div className='task-meta'>
                      <span className={`priority priority-${item.priority}`}>
                        {getPriorityLabel(item.priority)}
                      </span>
                      <span>{getStatusLabel(item.status)}</span>
                      <span>{formatDate(item.date)}</span>
                    </div>
                  </div>

                  <button
                    className='delete-button'
                    type='button'
                    onClick={() => deleteTask(item._id)}
                    title='Delete task'
                    aria-label='Delete task'
                  >
                    <Trash2 size={18} />
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className='empty-state'>
              {data.search ? 'No tasks match your search.' : 'No tasks yet.'}
            </div>
          )}
        </section>

        <aside id='task-right'>
          <div className='form-title-row'>
            <div>
              <p>New</p>
              <h2>Add Task</h2>
            </div>
            <Plus size={22} />
          </div>

          <form className='task-form' onSubmit={submitHandler}>
            <div>
              <label htmlFor='title'>Title</label>
              <input
                id='title'
                name='title'
                type='text'
                value={task.title}
                onChange={inputHandler}
                minLength='6'
                maxLength='25'
                required
              />
              <div className='err-message'>{fieldErrors.title}</div>
            </div>

            <div>
              <label htmlFor='discription'>Description</label>
              <textarea
                id='discription'
                name='discription'
                value={task.discription}
                onChange={inputHandler}
                minLength='15'
                maxLength='200'
                required
              />
              <div className='err-message'>{fieldErrors.discription}</div>
            </div>

            <div className='form-row'>
              <div>
                <label htmlFor='priority'>Priority</label>
                <select
                  id='priority'
                  name='priority'
                  value={task.priority}
                  onChange={inputHandler}
                  required
                >
                  <option value='heigh'>High</option>
                  <option value='moderate'>Moderate</option>
                  <option value='light'>Light</option>
                </select>
                <div className='err-message'>{fieldErrors.priority}</div>
              </div>

              <div>
                <label htmlFor='date'>Due Date</label>
                <input
                  id='date'
                  name='date'
                  type='date'
                  value={task.date}
                  onChange={inputHandler}
                />
              </div>
            </div>

            <button className='save-task-button' type='submit' disabled={saving}>
              <Plus size={18} />
              {saving ? 'Saving' : 'Add Task'}
            </button>
          </form>
        </aside>
      </main>
    </div>
  )
}
