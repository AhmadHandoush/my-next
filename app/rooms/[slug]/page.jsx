import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Header } from '@/components/header'
import { BookingForm } from '@/components/booking-form'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Users, Check } from 'lucide-react'
import { getSingleRoom } from '@/context/queries/room'
import Slots from '@/components/room/Slots'

export default async function RoomDetailsPage({ params }) {
  const { slug } = await params
  console.log({ slug })
  const room = await getSingleRoom(slug)
  console.log({ room })

  // if (!room) {
  //   notFound()
  // }

  return (
    <div className="min-h-screen flex flex-col">
      {/* <Header /> */}

      <main className="flex-1 py-8 px-4">
        <div className="container mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to rooms
          </Link>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Room Details */}
            <div className="lg:col-span-2 space-y-6">
              <div className="relative aspect-video rounded-lg overflow-hidden">
                <Image
                  src={room.image || "/placeholder.svg"}
                  alt={room.name}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 1024px) 100vw, 66vw"
                />
                {!room.available && (
                  <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                    <Badge variant="secondary" className="text-lg px-4 py-2">
                      Currently Unavailable
                    </Badge>
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-start justify-between gap-4 mb-4">
                  <h1 className="text-3xl font-bold">{room.name}</h1>
                  <div className="flex items-center gap-2 text-muted-foreground shrink-0">
                    <Users className="h-5 w-5" />
                    <span>Up to {room.capacity} guests</span>
                  </div>
                </div>

                <p className="text-lg text-muted-foreground mb-6">
                  {room.description}
                </p>

                <div className="flex items-baseline gap-2 mb-6">
                  <span className="text-3xl font-bold">${room.price}</span>
                  <span className="text-muted-foreground">per night</span>
                </div>

                <Slots slug={slug} />
              </div>
            </div>

            {/* Booking Form */}
            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <BookingForm room={room} />
              </div>
            </div>
          </div>
        </div>
      </main>


    </div>
  )
}
