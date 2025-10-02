'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Users, Clock, Video, RefreshCw } from 'lucide-react'
import { initializeSocket } from '@/lib/socket'

export default function AgentDashboard() {
  const router = useRouter()
  const [socket, setSocket] = useState(null)
  const [availableRooms, setAvailableRooms] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const hasRequestedRef = useRef(false)

  useEffect(() => {
    console.log('Agent dashboard: Initializing socket connection')
    const socketInstance = initializeSocket()
    setSocket(socketInstance)

    // Wait for socket to connect before requesting rooms
    const handleConnect = () => {
      if (!hasRequestedRef.current) {
        console.log('Agent dashboard: Socket connected, requesting rooms')
        socketInstance.emit('get-available-rooms')
        hasRequestedRef.current = true
      } else {
        console.log('Agent dashboard: Already requested rooms, skipping')
      }
    }

    // Listen for room updates
    const handleAvailableRooms = (rooms) => {
      console.log('Agent dashboard: Received available rooms:', rooms)
      setAvailableRooms(rooms)
      setIsLoading(false)
    }

    // If already connected, request rooms immediately
    if (socketInstance.connected) {
      console.log('Agent dashboard: Socket already connected')
      handleConnect()
    } else {
      console.log('Agent dashboard: Waiting for socket to connect')
      socketInstance.on('connect', handleConnect)
    }

    socketInstance.on('available-rooms', handleAvailableRooms)

    // Timeout fallback - if no response after 5 seconds, show empty state
    const timeout = setTimeout(() => {
      if (isLoading) {
        console.warn('Agent dashboard: No response after 5 seconds, showing empty state')
        setIsLoading(false)
        setAvailableRooms([])
      }
    }, 5000)

    return () => {
      clearTimeout(timeout)
      socketInstance.off('connect', handleConnect)
      socketInstance.off('available-rooms', handleAvailableRooms)
      hasRequestedRef.current = false
    }
  }, [])

  const joinRoom = (roomId) => {
    router.push(`/room/${roomId}?type=agent`)
  }

  const refreshRooms = () => {
    if (socket && socket.connected) {
      console.log('Agent dashboard: Manually refreshing rooms')
      setIsLoading(true)
      socket.emit('get-available-rooms')
    } else {
      console.error('Agent dashboard: Cannot refresh - socket not connected')
      setIsLoading(false)
    }
  }

  const formatTime = (isoString) => {
    if (!isoString) return 'Just now'
    const date = new Date(isoString)
    const now = new Date()
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / 60000)
    
    if (diffMins < 1) return 'Just now'
    if (diffMins === 1) return '1 minute ago'
    if (diffMins < 60) return `${diffMins} minutes ago`
    
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours === 1) return '1 hour ago'
    return `${diffHours} hours ago`
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold">Agent Dashboard</h1>
            <div className="px-3 py-1 bg-blue-600 rounded-lg">
              <span className="text-sm font-medium">Agent</span>
            </div>
          </div>
          <button
            onClick={refreshRooms}
            className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            disabled={isLoading}
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Available Rooms</h2>
          <p className="text-gray-400">
            Select a room to join and connect with a customer
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <RefreshCw className="w-12 h-12 mx-auto mb-4 text-blue-500 animate-spin" />
              <p className="text-gray-400">Loading available rooms...</p>
            </div>
          </div>
        ) : availableRooms.length === 0 ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Users className="w-16 h-16 mx-auto mb-4 text-gray-600" />
              <h3 className="text-xl font-semibold mb-2">No Rooms Available</h3>
              <p className="text-gray-400 mb-4">
                Waiting for customers to create rooms...
              </p>
              <button
                onClick={refreshRooms}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                Refresh
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableRooms.map((room) => (
              <div
                key={room.roomId}
                className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-blue-500 transition-all cursor-pointer group"
                onClick={() => joinRoom(room.roomId)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-blue-600/20 rounded-lg group-hover:bg-blue-600/30 transition-colors">
                    <Video className="w-6 h-6 text-blue-500" />
                  </div>
                  <div className="px-2 py-1 bg-green-600/20 rounded text-green-500 text-xs font-medium">
                    Available
                  </div>
                </div>

                <h3 className="text-lg font-semibold mb-3 font-mono">
                  {room.roomId}
                </h3>

                <div className="space-y-2 text-sm text-gray-400">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    <span>
                      {room.participantCount} customer{room.participantCount !== 1 ? 's' : ''} waiting
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{formatTime(room.createdAt)}</span>
                  </div>
                </div>

                <button className="w-full mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors font-medium group-hover:shadow-lg group-hover:shadow-blue-500/50">
                  Join Room
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
