import { Header } from '@/components/header'
import { RoomCard } from '@/components/room-card'
import { getRooms } from '@/context/queries/home'
const fetchRooms = async () => {
  const rooms = await getRooms()
  return rooms
}

export default async function HomePage() {
  const rooms = await fetchRooms()
  return (
    <div className="min-h-screen flex flex-col">

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative bg-muted/30 py-20 px-4">
          <div className="container mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 text-balance">
              Find Your Perfect Stay
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8 text-pretty">
              Discover comfortable rooms and suites designed for relaxation.
              Book your ideal accommodation with HND today.
            </p>
          </div>
        </section>

        {/* Rooms Section */}
        <section className="py-16 px-4">
          <div className="container mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold">Available Rooms</h2>
                <p className="text-muted-foreground">Choose from our selection of premium accommodations</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rooms.map((room) => (
                <RoomCard key={room?._id} room={room} />
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8 px-4">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} HND. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
