//get the rooms 
import { api } from '@/lib/api'

export const getRooms = () => api.get('/home/rooms').then((res) => res.results)