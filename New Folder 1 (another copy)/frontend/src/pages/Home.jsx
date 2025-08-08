import React, { useEffect, useState } from 'react'
import api, { setAuthToken } from '../services/api'
import { useNavigate } from 'react-router-dom'

export default function Home(){
  const [venues, setVenues] = useState([])
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [me, setMe] = useState(null)
  const navigate = useNavigate()

  useEffect(()=> {
    if(token){
      setAuthToken(token)
      try { setMe(JSON.parse(localStorage.getItem('me')) || null) } catch(e){ }
    } else {
      setAuthToken(null)
      setMe(null)
    }
  }, [token])

  useEffect(()=>{
    async function load(){
      try{
        // backend: GET /api/venues returns venues with populated queues
        const r = await api.get('/venues')
        setVenues(r.data)
      }catch(e){
        setVenues([])
      }
    }
    load()
  }, [])

  async function guest(){
    const name = prompt('Enter name (optional)')
    try{
      const r = await api.post('/auth/guest', { name })
      localStorage.setItem('token', r.data.token)
      localStorage.setItem('me', JSON.stringify(r.data.user))
      setToken(r.data.token)
      setMe(r.data.user)
      alert('Guest token created')
    }catch(e){ alert('Error creating guest token') }
  }

  return (
    <div>
      <section className="card">
        <h2>Access</h2>
        <div className="small">Create an anonymous guest token or login/register for history & admin features.</div>
        <div style={{marginTop:8}}>
          {!token ? (
            <>
              <button className="button" onClick={guest}>Create Guest Token</button>{' '}
              <button className="button" onClick={()=>navigate('/login')}>Login</button>{' '}
              <button className="button" onClick={()=>navigate('/register')}>Register</button>
            </>
          ) : (
            <>
              <div>Signed in as <strong>{me?.name || 'User'}</strong></div>
              <button className="button" onClick={()=>{
                localStorage.removeItem('token'); localStorage.removeItem('me'); setToken(''); setMe(null);
                setAuthToken(null);
              }}>Logout</button>
            </>
          )}
        </div>
      </section>

      <section className="card">
        <h2>Venues & Queues</h2>
        {venues.length === 0 && <div className="small">No venues found. Admin can create them from Admin panel.</div>}
        {venues.map(v => (
          <div key={v._id} style={{marginBottom:12}}>
            <strong>{v.name}</strong> — <span className="small">{v.location}</span>
            <div style={{marginTop:8}}>
              {v.queues?.map(q => (
                <div key={q._id} className="queue-row">
                  <div><strong>{q.name}</strong> — Now: {q.nowServing} — Waiting: {q.queue?.filter(x=>x.status==='waiting').length || 0}</div>
                  <div>
                    <button className="button" onClick={()=>navigate('/queue/' + q._id)}>Open</button>
                    <button className="button" onClick={async ()=>{
                      if(!localStorage.getItem('token')) return alert('Please login or create guest token first')
                      try{
                        const r = await api.post(`/queues/${q._id}/join`, {})
                        alert(`Joined — Token: ${r.data.tokenNumber} | Position: ${r.data.position}`)
                      }catch(e){
                        alert('Could not join: ' + (e.response?.data?.message || e.message))
                      }
                    }}>Join</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
