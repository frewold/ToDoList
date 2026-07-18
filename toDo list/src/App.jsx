import { Navigate, Routes, Route } from 'react-router-dom'
import { SignUpPage } from './pages/SignUpPage'
import { SignInPage } from './pages/SignInPage'
import { HomePage } from './pages/hOme.jsx'
//import { ProtectPath } from './components/NavBar'
import { Hade } from './components/nav-bar/navBar.jsx'
import './App.css'


function App() {
  return (
    <Routes>
     <Route index element={<SignUpPage/>}/>
     <Route path="sign-in" element={<SignInPage/>}/>
     <Route path="p" element={<Hade/>}>
      <Route index element={<Navigate to="home" replace />}/>
      <Route path="home" element={<HomePage/>}/>
     </Route>
     <Route path="*" element={<Navigate to="/sign-in" replace />}/>
    </Routes>
  )
}
export default App
