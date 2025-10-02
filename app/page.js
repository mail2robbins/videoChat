'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Video, Users } from 'lucide-react'

export default function Home() {
  const router = useRouter()
  const [roomId, setRoomId] = useState('')
  const [userType, setUserType] = useState('customer')

  const createRoom = () => {
    if (userType === 'agent') {
      // Agents go to dashboard to see available rooms
      router.push('/agent')
    } else {
      // Customers create a new room
      const newRoomId = Math.random().toString(36).substring(2, 9)
      router.push(`/room/${newRoomId}?type=${userType}`)
    }
  }

  const joinRoom = () => {
    if (roomId.trim()) {
      router.push(`/room/${roomId}?type=${userType}`)
    }
  }

  const goToAgentDashboard = () => {
    router.push('/agent')
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className="bg-blue-600 p-4 rounded-full">
                <Video className="w-12 h-12 text-white" />
              </div>
            </div>
            <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
              VideoChat WebRTC
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Secure video calls and screen sharing powered by WebRTC
            </p>
          </div>

          {/* User Type Selection */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Select User Type
            </h2>
            <div className="grid grid-cols-2 gap-4 mb-8">
              <button
                onClick={() => setUserType('customer')}
                className={`p-6 rounded-xl border-2 transition-all ${
                  userType === 'customer'
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                }`}
              >
                <Users className="w-8 h-8 mx-auto mb-3 text-blue-600" />
                <h3 className="font-semibold text-gray-900 dark:text-white">Customer</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  Join as a customer
                </p>
              </button>
              <button
                onClick={() => setUserType('agent')}
                className={`p-6 rounded-xl border-2 transition-all ${
                  userType === 'agent'
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                }`}
              >
                <Users className="w-8 h-8 mx-auto mb-3 text-blue-600" />
                <h3 className="font-semibold text-gray-900 dark:text-white">Agent</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  Join as an agent
                </p>
              </button>
            </div>

            {/* Create Room / Agent Dashboard */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {userType === 'agent' ? 'View Available Rooms' : 'Create New Room'}
              </h3>
              <button
                onClick={createRoom}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-xl transition-colors"
              >
                {userType === 'agent' ? 'Go to Agent Dashboard' : 'Create Room'}
              </button>
              {userType === 'agent' && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 text-center">
                  View and join rooms created by customers
                </p>
              )}
            </div>

            {/* Join Room */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Join Existing Room
              </h3>
              <div className="flex gap-4">
                <input
                  type="text"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  placeholder="Enter Room ID"
                  className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 dark:bg-gray-700 dark:text-white"
                  onKeyPress={(e) => e.key === 'Enter' && joinRoom()}
                />
                <button
                  onClick={joinRoom}
                  disabled={!roomId.trim()}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-8 rounded-xl transition-colors"
                >
                  Join
                </button>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center">
              <div className="bg-blue-100 dark:bg-blue-900/30 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                <Video className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">HD Video Calls</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Crystal clear video communication
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center">
              <div className="bg-green-100 dark:bg-green-900/30 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                <Video className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Screen Sharing</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Share your screen instantly
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 text-center">
              <div className="bg-purple-100 dark:bg-purple-900/30 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Secure & Private</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                End-to-end encrypted calls
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
