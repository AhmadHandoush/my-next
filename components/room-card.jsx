'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Users, Wifi, Wind, Coffee } from 'lucide-react'

const amenityIcons = {
  WiFi: Wifi,
  'Air Conditioning': Wind,
  'Coffee Maker': Coffee,
}

export function RoomCard({ room }) {
  return (
    <Card className="overflow-hidden group" >
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={`${process.env.NEXT_PUBLIC_IMAGE_URL}/${room.image}` || "/placeholder.svg"}
          alt={room.name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        {!room.available && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
            <Badge variant="secondary" className="text-base">
              Not Available
            </Badge>
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-lg leading-tight">{room.name}</h3>
          <div className="flex items-center gap-1 text-muted-foreground shrink-0">
            <Users className="h-4 w-4" />
            <span className="text-sm">{room.capacity}</span>
          </div>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {room.description}
        </p>
        {/* <div className="flex flex-wrap gap-1">l
          {room.amenities.slice(0, 3).map((amenity) => (
            <Badge key={amenity} variant="outline" className="text-xs">
              {amenity}
            </Badge>
          ))}
          {room.amenities.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{room.amenities.length - 3} more
            </Badge>
          )}
        </div> */}
      </CardContent>
      <CardFooter className="p-4 pt-0 flex items-center justify-between">
        <div>
          <span className="text-2xl font-bold">${room.price}</span>
          <span className="text-muted-foreground text-sm">/night</span>
        </div>
        <Button asChild disabled={!room.available}>
          <Link href={`/rooms/${room?.slug}`}>
            View More
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
