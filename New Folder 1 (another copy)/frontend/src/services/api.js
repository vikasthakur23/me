import axios from 'axios';
const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const instance = axios.create({ baseURL: API, headers: { 'Content-Type': 'application/json' } });

export function setAuthToken(token){
  if(token) instance.defaults.headers.common['Authorization'] = 'Bearer ' + token;
  else delete instance.defaults.headers.common['Authorization'];
}

export default instance;
