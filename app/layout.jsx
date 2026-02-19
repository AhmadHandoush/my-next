import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import { Header } from '@/components/header'
import Footer from '@/components/layout/Footer'
const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'HND - Rooms & Booking',
  description: 'Find and book your perfect room with HND',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>

        <Providers>
          <Header />
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  )
}
