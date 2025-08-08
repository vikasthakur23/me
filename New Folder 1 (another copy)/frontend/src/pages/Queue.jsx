import React, {useEffect, useState} from 'react'
import { useParams } from 'react-router-dom'
import io from 'socket.io-client'
import api from '../services/api'

export default function Queue(){
  const { id } = useParams()
  const [queue, setQueue] = useState(null)
  const [socket, setSocket] = useState(null)
  const API_ROOT = import.meta.env.VITE_API_URL?.replace('/api','') || 'http://localhost:5000'

  useEffect(()=>{
    async function load(){
      try{
        const r = await api.get(`/queues/${id}/status`)
        setQueue(r.data.queue)
      }catch(e){ console.error(e) }
    }
    load()
  }, [id])

  useEffect(()=>{
    const s = io(API_ROOT)
    setSocket(s)
    s.emit('joinRoom', id)
    s.on('queue_update', q => { if(String(q._id) === String(id)) setQueue(q) })
    return ()=> { s.emit('leaveRoom', id); s.disconnect() }
  }, [id, API_ROOT])

  if(!queue) return <div className="card">Loading...</div>

  return (
    <div>
      <div className="card">
        <h2>{queue.name}</h2>
        <div>Now serving: {queue.nowServing}</div>
        <div>Length: {queue.queue?.filter(x=>x.status==='waiting').length || 0}</div>
      </div>

      <div className="card">
        <h3>Queue preview</h3>
        <div className="small">{(queue.queue || []).slice(0,12).map(x=>x.tokenNumber).join(', ') || '—'}</div>
      </div>
    </div>
  )
}
