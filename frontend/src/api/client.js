import axios from 'axios'

const api = axios.create({
  baseURL: '',
  headers: { 'Content-Type': 'application/json' },
})

export const submitComplaint = (data) => api.post('/complaints/submit', data)
export const listComplaints  = (params) => api.get('/complaints/', { params })
export const trackComplaint  = (id) => api.get(`/complaints/track/${id}`)
export const updateStatus    = (data) => api.put('/complaints/update-status', data)
export const classifyText    = (text) => api.post('/classify/', { text })
export const getDashStats    = () => api.get('/dashboard/stats')
export const getRPATrigger   = () => api.get('/rpa/trigger')
