import React, {useEffect, useState} from 'react'
import api, { setAuthToken } from '../services/api'

export default function Admin(){
  const [venues, setVenues] = useState([])
  const [token, setToken] = useState(localStorage.getItem('token')||'')

  useEffect(()=>{
    if(token) setAuthToken(token)
    load()
  }, [token])

  async function load(){
    try{
      const r = await api.get('/venues')
      setVenues(r.data)
    }catch(e){
      setVenues([])
    }
  }

  async function loginAdmin(){
    const email = prompt('Admin email')
    const pass = prompt('password')
    try{
      const r = await api.post('/auth/login', { email, password: pass })
      localStorage.setItem('token', r.data.token)
      setToken(r.data.token)
      alert('Logged in as admin')
      load()
    }catch(e){
      alert('Login failed')
    }
  }

  async function createVenue(){
    const name = prompt('Venue name')
    const loc = prompt('Location')
    try{
      await api.post('/venues', { name, location: loc })
      alert('Venue created (superadmin required)')
      load()
    }catch(e){ alert('Error (requires superadmin)') }
  }

  async function addQueue(venueId){
    const name = prompt('Queue name')
    try{
      await api.post(`/venues/${venueId}/queues`, { name })
      alert('Queue added')
      load()
    }catch(e){ alert('Error adding queue') }
  }

  async function serve(queueId){
    try{
      await api.patch(`/admin/queues/${queueId}/serve`)
      alert('Served current token')
      load()
    }catch(e){ alert('Error serving') }
  }

  return (
    <div>
      <div className="card">
        <h2>Admin Panel</h2>
        {!token ? <button className="button" onClick={loginAdmin}>Login as Admin</button> :
          <button className="button" onClick={()=>{ localStorage.removeItem('token'); setToken(''); setAuthToken(null); }}>Logout</button>}
        <div style={{marginTop:8}}>
          <button className="button" onClick={createVenue}>Create Venue (superadmin)</button>
        </div>
      </div>

      <div className="card">
        <h3>Venues</h3>
        {venues.map(v=>(
          <div key={v._id} style={{marginBottom:12}}>
            <strong>{v.name}</strong> — <span className="small">{v.location}</span>
            <div style={{marginTop:8}}>
              <button className="button" onClick={()=>addQueue(v._id)}>Add Queue</button>
              <div style={{marginTop:8}}>
                {v.queues?.map(q=>(
                  <div key={q._id} style={{marginTop:6}}>
                    <span>{q.name} — Now: {q.nowServing} — Waiting: {q.queue?.filter(x=>x.status==='waiting').length || 0}</span>
                    <button className="button" style={{marginLeft:8}} onClick={()=>serve(q._id)}>Serve</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
