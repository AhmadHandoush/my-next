'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { useAuth } from '@/context/auth-context'
import { useBooking } from '@/context/booking-context'
import { Header } from '@/components/header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CalendarDays, Users, ArrowLeft } from 'lucide-react'

export default function BookingsPage() {
  const { user, isLoading: authLoading } = useAuth()
  const { getUserBookings, cancelBooking } = useBooking()
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
    }
  }, [user, authLoading, router])

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  const bookings = getUserBookings(user.id)
  const activeBookings = bookings.filter((b) => b.status === 'confirmed')
  const cancelledBookings = bookings.filter((b) => b.status === 'cancelled')

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const handleCancel = (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      cancelBooking(bookingId)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-8 px-4">
        <div className="container mx-auto max-w-4xl">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to rooms
          </Link>

          <h1 className="text-3xl font-bold mb-8">My Bookings</h1>

          {bookings.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <CalendarDays className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">No bookings yet</h2>
                <p className="text-muted-foreground mb-6">
                  You haven&apos;t made any bookings. Start exploring our rooms!
                </p>
                <Button asChild>
                  <Link href="/">Browse Rooms</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-8">
              {activeBookings.length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold mb-4">Active Bookings</h2>
                  <div className="space-y-4">
                    {activeBookings.map((booking) => (
                      <BookingCard
                        key={booking.id}
                        booking={booking}
                        formatDate={formatDate}
                        onCancel={handleCancel}
                      />
                    ))}
                  </div>
                </div>
              )}

              {cancelledBookings.length > 0 && (
                <div>
                  <h2 className="text-xl font-semibold mb-4 text-muted-foreground">
                    Cancelled Bookings
                  </h2>
                  <div className="space-y-4 opacity-60">
                    {cancelledBookings.map((booking) => (
                      <BookingCard
                        key={booking.id}
                        booking={booking}
                        formatDate={formatDate}
                        cancelled
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <footer className="border-t py-8 px-4">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} HND. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

function BookingCard({ booking, formatDate, onCancel, cancelled = false }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex gap-4">
          <div className="relative w-32 h-24 rounded-md overflow-hidden shrink-0">
            <Image
              src={booking.roomImage || "/placeholder.svg"}
              alt={booking.roomName}
              fill
              className="object-cover"
              sizes="128px"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold truncate">{booking.roomName}</h3>
              <Badge variant={cancelled ? 'secondary' : 'default'}>
                {cancelled ? 'Cancelled' : 'Confirmed'}
              </Badge>
            </div>
            <div className="text-sm text-muted-foreground space-y-1">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />
                <span>
                  {formatDate(booking.checkIn)} - {formatDate(booking.checkOut)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>{booking.guests} guest{booking.guests > 1 ? 's' : ''}</span>
              </div>
            </div>
            <div className="flex items-center justify-between mt-3">
              <div className="font-semibold">
                ${booking.totalPrice}{' '}
                <span className="text-sm font-normal text-muted-foreground">
                  ({booking.nights} night{booking.nights > 1 ? 's' : ''})
                </span>
              </div>
              {!cancelled && onCancel && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onCancel(booking.id)}
                  className="text-destructive hover:text-destructive"
                >
                  Cancel
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
