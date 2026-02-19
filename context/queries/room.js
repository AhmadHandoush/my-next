//get single room  
import { api } from '@/lib/api'

export const getSingleRoom = (slug) => api.get(`/home/rooms/${slug}`).then((res) => res.results)