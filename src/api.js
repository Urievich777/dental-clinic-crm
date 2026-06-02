import axios from 'axios'

const api = axios.create({
  baseURL: 'https://dental-clinic-backend-sd65.onrender.com/api'
})

export default api