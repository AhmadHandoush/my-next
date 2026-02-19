'use client'

import { createContext, useContext, useState, useEffect } from 'react'

const BookingContext = createContext(undefined)

export function BookingProvider({ children }) {
  const [bookings, setBookings] = useState([])

  useEffect(() => {
    // Load bookings from session storage
    const storedBookings = sessionStorage.getItem('hnd_bookings')
    if (storedBookings) {
      setBookings(JSON.parse(storedBookings))
    }
  }, [])

  const saveBookings = (newBookings) => {
    setBookings(newBookings)
    sessionStorage.setItem('hnd_bookings', JSON.stringify(newBookings))
  }

  const createBooking = (booking) => {
    const newBooking = {
      ...booking,
      id: `booking_${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'confirmed',
    }
    const newBookings = [...bookings, newBooking]
    saveBookings(newBookings)
    return newBooking
  }

  const cancelBooking = (bookingId) => {
    const newBookings = bookings.map((b) =>
      b.id === bookingId ? { ...b, status: 'cancelled' } : b
    )
    saveBookings(newBookings)
  }

  const getUserBookings = (userId) => {
    return bookings.filter((b) => b.userId === userId)
  }

  return (
    <BookingContext.Provider
      value={{ bookings, createBooking, cancelBooking, getUserBookings }}
    >
      {children}
    </BookingContext.Provider>
  )
}

export function useBooking() {
  const context = useContext(BookingContext)
  if (context === undefined) {
    throw new Error('useBooking must be used within a BookingProvider')
  }
  return context
}
