import React, {useState} from 'react'
import api, { setAuthToken } from '../services/api'
import { useNavigate } from 'react-router-dom'

export default function Login(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const navigate = useNavigate()

  async function submit(e){
    e.preventDefault()
    try{
      const r = await api.post('/auth/login', { email, password })
      localStorage.setItem('token', r.data.token)
      localStorage.setItem('me', JSON.stringify(r.data.user))
      setAuthToken(r.data.token)
      navigate('/')
    }catch(e){
      setErr(e.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="card" style={{maxWidth:420, margin:'20px auto'}}>
      <h2>Login</h2>
      {err && <div style={{color:'red'}}>{err}</div>}
      <form onSubmit={submit}>
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" required />
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" required />
        <button className="button" type="submit">Login</button>
      </form>
    </div>
  )
}
