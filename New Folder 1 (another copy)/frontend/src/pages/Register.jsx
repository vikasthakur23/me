import React, {useState} from 'react'
import api, { setAuthToken } from '../services/api'
import { useNavigate } from 'react-router-dom'

export default function Register(){
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const navigate = useNavigate()

  async function submit(e){
    e.preventDefault()
    try{
      const r = await api.post('/auth/signup', { name, email, password })
      localStorage.setItem('token', r.data.token)
      localStorage.setItem('me', JSON.stringify(r.data.user))
      setAuthToken(r.data.token)
      navigate('/')
    }catch(e){
      setErr(e.response?.data?.message || 'Register failed')
    }
  }

  return (
    <div className="card" style={{maxWidth:420, margin:'20px auto'}}>
      <h2>Register</h2>
      {err && <div style={{color:'red'}}>{err}</div>}
      <form onSubmit={submit}>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Full name" required />
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" required />
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password (min 6)" required />
        <button className="button" type="submit">Register</button>
      </form>
    </div>
  )
}
