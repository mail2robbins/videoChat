import './globals.css'

export const metadata = {
  title: 'VideoChat WebRTC',
  description: 'Video call and screenshare application using WebRTC',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
