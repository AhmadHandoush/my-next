export const rooms = [
  {
    id: '1',
    slug: 'deluxe-suite',
    name: 'Deluxe Suite',
    description: 'Spacious suite with city views, king-size bed, and premium amenities.',
    price: 250,
    capacity: 2,
    amenities: ['WiFi', 'Air Conditioning', 'Mini Bar', 'Room Service', 'City View'],
    image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80',
    available: true,
  },
  {
    id: '2',
    slug: 'executive-room',
    name: 'Executive Room',
    description: 'Modern room with work desk, high-speed internet, and comfortable queen bed.',
    price: 180,
    capacity: 2,
    amenities: ['WiFi', 'Air Conditioning', 'Work Desk', 'Coffee Maker'],
    image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&q=80',
    available: true,
  },
  {
    id: '3',
    slug: 'family-room',
    name: 'Family Room',
    description: 'Perfect for families with two queen beds and extra space for kids.',
    price: 220,
    capacity: 4,
    amenities: ['WiFi', 'Air Conditioning', 'Mini Fridge', 'TV', 'Balcony'],
    image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&q=80',
    available: true,
  },
  {
    id: '4',
    slug: 'ocean-view-suite',
    name: 'Ocean View Suite',
    description: 'Luxurious suite with panoramic ocean views and private balcony.',
    price: 350,
    capacity: 2,
    amenities: ['WiFi', 'Air Conditioning', 'Ocean View', 'Jacuzzi', 'Mini Bar'],
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80',
    available: true,
  },
  {
    id: '5',
    slug: 'standard-room',
    name: 'Standard Room',
    description: 'Comfortable room with all essential amenities at an affordable price.',
    price: 120,
    capacity: 2,
    amenities: ['WiFi', 'Air Conditioning', 'TV'],
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80',
    available: true,
  },
  {
    id: '6',
    slug: 'penthouse',
    name: 'Penthouse',
    description: 'The ultimate luxury experience with panoramic views and exclusive amenities.',
    price: 500,
    capacity: 4,
    amenities: ['WiFi', 'Air Conditioning', 'Private Pool', 'Butler Service', 'Rooftop Terrace'],
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=80',
    available: false,
  },
]

export function getRoomById(slug) {
  return rooms.find((room) => room.slug === slug)
}

export function getAvailableRooms() {
  return rooms.filter((room) => room.available)
}
