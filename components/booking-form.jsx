'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/auth-context'
import { useBooking } from '@/context/booking-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { CalendarDays, Users } from 'lucide-react'

export function BookingForm({ room }) {
  const { user } = useAuth()
  const { createBooking } = useBooking()
  const router = useRouter()
  
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(1)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    const diffTime = end.getTime() - start.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays > 0 ? diffDays : 0
  }

  const nights = calculateNights()
  const totalPrice = nights * room.price

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!user) {
      router.push('/login')
      return
    }

    if (!checkIn || !checkOut) {
      setError('Please select check-in and check-out dates')
      return
    }

    if (nights < 1) {
      setError('Check-out must be after check-in')
      return
    }

    if (guests < 1 || guests > room.capacity) {
      setError(`Guests must be between 1 and ${room.capacity}`)
      return
    }

    setIsLoading(true)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500))

    createBooking({
      userId: user.id,
      roomId: room.id,
      roomName: room.name,
      roomImage: room.image,
      checkIn,
      checkOut,
      guests,
      nights,
      pricePerNight: room.price,
      totalPrice,
    })

    setIsLoading(false)
    router.push('/bookings')
  }

  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5" />
          Book This Room
        </CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="checkIn">Check-in</Label>
              <Input
                id="checkIn"
                type="date"
                min={today}
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="checkOut">Check-out</Label>
              <Input
                id="checkOut"
                type="date"
                min={checkIn || today}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="guests" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Guests (max {room.capacity})
            </Label>
            <Input
              id="guests"
              type="number"
              min={1}
              max={room.capacity}
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
            />
          </div>

          {nights > 0 && (
            <div className="pt-4 border-t space-y-2">
              <div className="flex justify-between text-sm">
                <span>${room.price} x {nights} night{nights > 1 ? 's' : ''}</span>
                <span>${totalPrice}</span>
              </div>
              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>${totalPrice}</span>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full" disabled={isLoading || !room.available}>
            {isLoading ? 'Processing...' : user ? 'Confirm Booking' : 'Sign in to Book'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
