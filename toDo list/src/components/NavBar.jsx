import { Outlet, replace, useNavigate } from "react-router-dom";
import { useState ,useEffect} from "react"
import { Menu, X } from 'lucide-react'
import './NavBar.css'
export function ProtectPath() {
  const [user, setUser] = useState({
    name: "",
    id: "",
    img:""
  })
  const [isOpen, setIsopen] = useState(false);
  const [data, setData] = useState('')

  const navigate = useNavigate()
  useEffect(() => {
    async function ProtectPath() {
      const responce = await fetch('http://localhost:3000/api/users/check', {
        method: 'Get',
        credentials: 'include'
      })
      const d = await responce.json()
      d.status === true ? setUser({
        name:d.name,
        id: d.id,
        img:d.img
      }):
      navigate('/sign-in', replace )
    }
    ProtectPath()
  }, [navigate])
  async function logoutHandler() {
    const res = await fetch('http://localhost:3000/api/users/logout', {
      method: 'post',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        id: user.id
      })
    })
    if (res.ok) {
      const d = await res.json()
      setData(d)
      console.log(d)
       console.log(data)
      d.data === 'logout succsess' &&  navigate('/sign-in', { replace: true })
    }
  }
  const list = [
    {name: 'Setting',
      link: '/setting',
    }, {
      name: 'History',
      link: '/History',
    }, {
      name: 'Logout',
      link: '/Logout',
    }
  ] 
  return (
    <>
      <header id="header">
        <div className="header-container">
          <div id="image-container">
            <img id="image" src={user.img} alt="user-profile" />
          </div>
          <div id="title">
            <h1>wellcome {user.name}</h1>
          </div>
          <div id="profile">
            <button className='menu-icon' onClick={()=>{setIsopen(!isOpen)}} >{isOpen? <X size={34}/> : <Menu size={34} />}</button>

            {isOpen && (
              <ul className='menu-list'>
                {list.map((item, index)=>(
                 <li key={item.name}> <button onClick={()=>{
                    if(index === 2){
                      logoutHandler()
                    }
                 }} className="button">{item.name}</button></li>
                ))}
              </ul>
            )}
          </div>
        </div>
    
      </header>
      <Outlet />
    </>
  )
}
