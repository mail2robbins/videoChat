const { createServer } = require('http')
const { createServer: createHttpsServer } = require('https')
const { readFileSync, existsSync } = require('fs')
const { join } = require('path')
const { Server } = require('socket.io')
const next = require('next')

const dev = process.env.NODE_ENV !== 'production'
const hostname = '0.0.0.0' // Listen on all network interfaces
const port = 3001

// Check if HTTPS certificates exist
const certPath = join(__dirname, 'certs', 'cert.pem')
const keyPath = join(__dirname, 'certs', 'key.pem')
const useHttps = existsSync(certPath) && existsSync(keyPath)

const app = next({ dev, hostname, port: 3000 })
const handler = app.getRequestHandler()

// Store room information
const rooms = new Map()

app.prepare().then(() => {
  let httpServer
  
  if (useHttps) {
    const httpsOptions = {
      key: readFileSync(keyPath),
      cert: readFileSync(certPath),
    }
    httpServer = createHttpsServer(httpsOptions, handler)
    console.log('HTTPS enabled - certificates found')
  } else {
    httpServer = createServer(handler)
    console.log('HTTP mode - no certificates found (run generate-cert.ps1 for HTTPS)')
  }

  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  })

  // Helper function to broadcast available rooms to all connected clients
  function broadcastAvailableRooms() {
    const availableRooms = []
    rooms.forEach((room, roomId) => {
      const hasCustomer = room.participants.some(p => p.userType === 'customer')
      const hasAgent = room.participants.some(p => p.userType === 'agent')
      
      if (hasCustomer && !hasAgent) {
        availableRooms.push({
          roomId,
          participantCount: room.participants.length,
          createdAt: room.createdAt,
        })
      }
    })
    io.emit('available-rooms', availableRooms)
  }

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id)

    // Send list of available rooms to agents
    socket.on('get-available-rooms', () => {
      console.log('Received get-available-rooms request from:', socket.id)
      console.log('Current rooms:', Array.from(rooms.keys()))
      
      const availableRooms = []
      rooms.forEach((room, roomId) => {
        console.log(`Room ${roomId}:`, room.participants.map(p => p.userType))
        
        // Only show rooms with customers waiting (no agent yet)
        const hasCustomer = room.participants.some(p => p.userType === 'customer')
        const hasAgent = room.participants.some(p => p.userType === 'agent')
        
        if (hasCustomer && !hasAgent) {
          availableRooms.push({
            roomId,
            participantCount: room.participants.length,
            createdAt: room.createdAt,
          })
        }
      })
      
      console.log('Sending available rooms:', availableRooms)
      socket.emit('available-rooms', availableRooms)
    })

    socket.on('join-room', ({ roomId, userType }) => {
      console.log(`User ${socket.id} joining room ${roomId} as ${userType}`)

      // Leave any existing rooms
      socket.rooms.forEach((room) => {
        if (room !== socket.id) {
          socket.leave(room)
        }
      })

      // Join the new room
      socket.join(roomId)

      // Initialize room if it doesn't exist
      if (!rooms.has(roomId)) {
        rooms.set(roomId, {
          participants: [],
          createdAt: new Date().toISOString(),
        })
      }

      const room = rooms.get(roomId)
      const isInitiator = room.participants.length === 0

      // Add participant to room
      room.participants.push({
        socketId: socket.id,
        userType,
      })

      // Notify the user they joined
      socket.emit('room-joined', {
        isInitiator,
        participantCount: room.participants.length,
      })

      // Notify others in the room
      socket.to(roomId).emit('user-joined', {
        participantCount: room.participants.length,
      })

      console.log(`Room ${roomId} now has ${room.participants.length} participants`)

      // Broadcast updated room list to all agents
      broadcastAvailableRooms()
    })

    socket.on('offer', ({ roomId, offer }) => {
      console.log(`Offer from ${socket.id} in room ${roomId}`)
      socket.to(roomId).emit('offer', { offer })
    })

    socket.on('answer', ({ roomId, answer }) => {
      console.log(`Answer from ${socket.id} in room ${roomId}`)
      socket.to(roomId).emit('answer', { answer })
    })

    socket.on('ice-candidate', ({ roomId, candidate }) => {
      console.log(`ICE candidate from ${socket.id} in room ${roomId}`)
      socket.to(roomId).emit('ice-candidate', { candidate })
    })

    socket.on('leave-room', ({ roomId }) => {
      handleLeaveRoom(socket, roomId)
    })

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id)

      // Remove user from all rooms
      rooms.forEach((room, roomId) => {
        handleLeaveRoom(socket, roomId)
      })
    })

    function handleLeaveRoom(socket, roomId) {
      if (!rooms.has(roomId)) return

      const room = rooms.get(roomId)
      const participantIndex = room.participants.findIndex(
        (p) => p.socketId === socket.id
      )

      if (participantIndex !== -1) {
        room.participants.splice(participantIndex, 1)
        console.log(`User ${socket.id} left room ${roomId}`)

        // Notify others in the room
        socket.to(roomId).emit('user-left', {
          participantCount: room.participants.length,
        })

        // Clean up empty rooms
        if (room.participants.length === 0) {
          rooms.delete(roomId)
          console.log(`Room ${roomId} deleted (empty)`)
        }

        // Broadcast updated room list to all agents
        broadcastAvailableRooms()
      }

      socket.leave(roomId)
    }
  })

  httpServer
    .once('error', (err) => {
      console.error(err)
      process.exit(1)
    })
    .listen(port, () => {
      const protocol = useHttps ? 'https' : 'http'
      console.log(`> Signaling server ready on ${protocol}://${hostname}:${port}`)
      if (!useHttps) {
        console.log('> WARNING: Running in HTTP mode. Mobile devices require HTTPS for camera/microphone access.')
        console.log('> Run generate-cert.ps1 to enable HTTPS')
      }
    })
})
