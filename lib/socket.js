import { io } from 'socket.io-client'

let socket = null

export const initializeSocket = () => {
  if (!socket) {
    // Automatically use the correct protocol based on the current page
    const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:'
    const host = window.location.hostname
    const port = window.location.port || '3001'
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || `${protocol}//${host}:${port}`
    
    console.log('Connecting to socket server:', socketUrl)
    socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    })

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id)
    })

    socket.on('disconnect', () => {
      console.log('Socket disconnected')
    })

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error)
    })
  }

  return socket
}

export const getSocket = () => {
  if (!socket) {
    return initializeSocket()
  }
  return socket
}

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}
