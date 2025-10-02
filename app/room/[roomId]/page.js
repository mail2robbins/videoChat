'use client'

import { useEffect, useRef, useState } from 'react'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Monitor,
  MonitorOff,
  PhoneOff,
  Copy,
  Check,
  Users,
} from 'lucide-react'
import { WebRTCService } from '@/lib/webrtc'
import { initializeSocket } from '@/lib/socket'

export default function Room() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const roomId = params.roomId
  const userType = searchParams.get('type') || 'customer'

  const [socket, setSocket] = useState(null)
  const [webrtcService] = useState(() => new WebRTCService())
  const [isConnected, setIsConnected] = useState(false)
  const [connectionState, setConnectionState] = useState('new')
  const [isAudioEnabled, setIsAudioEnabled] = useState(true)
  const [isVideoEnabled, setIsVideoEnabled] = useState(true)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState(null)
  const [participantCount, setParticipantCount] = useState(1)

  const localVideoRef = useRef(null)
  const remoteVideoRef = useRef(null)
  const hasJoinedRef = useRef(false)

  useEffect(() => {
    const initializeConnection = async () => {
      try {
        // Initialize socket
        const socketInstance = initializeSocket()
        setSocket(socketInstance)
        webrtcService.setSocket(socketInstance)
        webrtcService.setRoomId(roomId)

        // Get local media stream
        const stream = await webrtcService.getLocalStream()
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream
        }

        // Set up WebRTC callbacks
        webrtcService.onLocalStream((localStream) => {
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = localStream
          }
        })

        webrtcService.onRemoteStream((remoteStream) => {
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = remoteStream
          }
        })

        webrtcService.onConnectionStateChange((state) => {
          setConnectionState(state)
          if (state === 'connected') {
            setIsConnected(true)
          } else if (state === 'disconnected' || state === 'failed') {
            setIsConnected(false)
          }
        })

        // Socket event listeners (set up before joining)
        const handleRoomJoined = async ({ isInitiator, participantCount }) => {
          console.log('Room joined, isInitiator:', isInitiator, 'participantCount:', participantCount)
          webrtcService.setIsInitiator(isInitiator)
          setParticipantCount(participantCount)

          await webrtcService.initializePeerConnection()

          // Only create offer if there's someone else in the room
          if (isInitiator && participantCount > 1) {
            console.log('Creating offer as initiator')
            await webrtcService.createOffer()
          }
        }

        const handleUserJoined = async ({ participantCount }) => {
          console.log('User joined room, participant count:', participantCount)
          setParticipantCount(participantCount)
          
          // If we're already in the room and someone else joins, create an offer
          if (webrtcService.isInitiator && participantCount === 2) {
            console.log('Creating offer for new participant')
            // Don't reinitialize - peer connection already exists
            await webrtcService.createOffer()
          }
        }

        const handleOffer = async ({ offer }) => {
          console.log('Received offer')
          await webrtcService.handleOffer(offer)
        }

        const handleAnswer = async ({ answer }) => {
          console.log('Received answer')
          await webrtcService.handleAnswer(answer)
        }

        const handleIceCandidate = async ({ candidate }) => {
          console.log('Received ICE candidate')
          await webrtcService.handleIceCandidate(candidate)
        }

        const handleUserLeft = ({ participantCount }) => {
          console.log('User left room')
          setParticipantCount(participantCount)
          setIsConnected(false)
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = null
          }
        }

        const handleError = ({ message }) => {
          console.error('Socket error:', message)
          setError(message)
        }

        socketInstance.on('room-joined', handleRoomJoined)
        socketInstance.on('user-joined', handleUserJoined)
        socketInstance.on('offer', handleOffer)
        socketInstance.on('answer', handleAnswer)
        socketInstance.on('ice-candidate', handleIceCandidate)
        socketInstance.on('user-left', handleUserLeft)
        socketInstance.on('error', handleError)

        // Join room only once
        if (!hasJoinedRef.current) {
          console.log('Joining room:', roomId, 'as', userType)
          socketInstance.emit('join-room', { roomId, userType })
          hasJoinedRef.current = true
        } else {
          console.log('Already joined room, skipping duplicate join')
        }

        // Cleanup function
        return () => {
          console.log('Cleaning up connection')
          socketInstance.off('room-joined', handleRoomJoined)
          socketInstance.off('user-joined', handleUserJoined)
          socketInstance.off('offer', handleOffer)
          socketInstance.off('answer', handleAnswer)
          socketInstance.off('ice-candidate', handleIceCandidate)
          socketInstance.off('user-left', handleUserLeft)
          socketInstance.off('error', handleError)
          
          socketInstance.emit('leave-room', { roomId })
          webrtcService.cleanup()
          hasJoinedRef.current = false
        }
      } catch (err) {
        console.error('Error initializing connection:', err)
        let errorMessage = 'Failed to initialize connection'
        
        if (err.name === 'NotReadableError') {
          errorMessage = 'Camera/Microphone is in use by another application. Please close other apps and refresh the page.'
        } else if (err.name === 'NotAllowedError') {
          errorMessage = 'Camera/Microphone access denied. Please allow permissions and refresh the page.'
        } else if (err.name === 'NotFoundError') {
          errorMessage = 'No camera or microphone found. Please connect a device and refresh.'
        } else if (err.message) {
          errorMessage = err.message
        }
        
        setError(errorMessage)
      }
    }

    const cleanup = initializeConnection()

    return () => {
      if (cleanup && typeof cleanup.then === 'function') {
        cleanup.then(cleanupFn => {
          if (cleanupFn) cleanupFn()
        })
      }
    }
  }, [roomId, userType])

  const toggleAudio = () => {
    const newState = !isAudioEnabled
    webrtcService.toggleAudio(newState)
    setIsAudioEnabled(newState)
  }

  const toggleVideo = () => {
    const newState = !isVideoEnabled
    webrtcService.toggleVideo(newState)
    setIsVideoEnabled(newState)
  }

  const toggleScreenShare = async () => {
    try {
      if (isScreenSharing) {
        await webrtcService.stopScreenShare()
        setIsScreenSharing(false)
      } else {
        await webrtcService.startScreenShare()
        setIsScreenSharing(true)
      }
    } catch (err) {
      console.error('Error toggling screen share:', err)
      let errorMessage = 'Failed to toggle screen share'
      
      if (err.message.includes('Peer connection not established')) {
        errorMessage = 'Please wait for the call to connect before sharing your screen'
      } else if (err.name === 'NotAllowedError') {
        errorMessage = 'Screen share permission denied'
      } else if (err.message) {
        errorMessage = err.message
      }
      
      setError(errorMessage)
      setTimeout(() => setError(null), 5000)
    }
  }

  const endCall = () => {
    if (socket) {
      socket.emit('leave-room', { roomId })
    }
    webrtcService.cleanup()
    router.push('/')
  }

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const getConnectionStatusColor = () => {
    switch (connectionState) {
      case 'connected':
        return 'bg-green-500'
      case 'connecting':
        return 'bg-yellow-500'
      case 'disconnected':
      case 'failed':
        return 'bg-red-500'
      default:
        return 'bg-gray-500'
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-semibold">VideoChat WebRTC</h1>
            <div className="flex items-center gap-2 px-3 py-1 bg-gray-700 rounded-lg">
              <span className="text-sm text-gray-400">Room:</span>
              <span className="font-mono text-sm">{roomId}</span>
              <button
                onClick={copyRoomId}
                className="ml-2 p-1 hover:bg-gray-600 rounded transition-colors"
                title="Copy Room ID"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-500" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-gray-700 rounded-lg">
              <Users className="w-4 h-4" />
              <span className="text-sm">{participantCount}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${getConnectionStatusColor()}`} />
              <span className="text-sm capitalize">{connectionState}</span>
            </div>
            <div className="px-3 py-1 bg-blue-600 rounded-lg">
              <span className="text-sm font-medium capitalize">{userType}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-500 text-white px-6 py-3 text-center">
          <p>{error}</p>
        </div>
      )}

      {/* Video Grid */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Remote Video */}
          <div className="relative bg-gray-800 rounded-2xl overflow-hidden aspect-video">
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
            {!isConnected && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
                <div className="text-center">
                  <Users className="w-16 h-16 mx-auto mb-4 text-gray-600" />
                  <p className="text-gray-400">Waiting for participant...</p>
                </div>
              </div>
            )}
            <div className="absolute top-4 left-4 px-3 py-1 bg-black/50 rounded-lg backdrop-blur-sm">
              <span className="text-sm font-medium">Remote</span>
            </div>
          </div>

          {/* Local Video */}
          <div className="relative bg-gray-800 rounded-2xl overflow-hidden aspect-video">
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover mirror"
            />
            <div className="absolute top-4 left-4 px-3 py-1 bg-black/50 rounded-lg backdrop-blur-sm">
              <span className="text-sm font-medium">You ({userType})</span>
            </div>
            {isScreenSharing && (
              <div className="absolute top-4 right-4 px-3 py-1 bg-blue-600 rounded-lg">
                <span className="text-sm font-medium">Sharing Screen</span>
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={toggleAudio}
            className={`p-4 rounded-full transition-all ${
              isAudioEnabled
                ? 'bg-gray-700 hover:bg-gray-600'
                : 'bg-red-600 hover:bg-red-700'
            }`}
            title={isAudioEnabled ? 'Mute' : 'Unmute'}
          >
            {isAudioEnabled ? (
              <Mic className="w-6 h-6" />
            ) : (
              <MicOff className="w-6 h-6" />
            )}
          </button>

          <button
            onClick={toggleVideo}
            className={`p-4 rounded-full transition-all ${
              isVideoEnabled
                ? 'bg-gray-700 hover:bg-gray-600'
                : 'bg-red-600 hover:bg-red-700'
            }`}
            title={isVideoEnabled ? 'Stop Video' : 'Start Video'}
          >
            {isVideoEnabled ? (
              <Video className="w-6 h-6" />
            ) : (
              <VideoOff className="w-6 h-6" />
            )}
          </button>

          <button
            onClick={toggleScreenShare}
            className={`p-4 rounded-full transition-all ${
              isScreenSharing
                ? 'bg-blue-600 hover:bg-blue-700'
                : 'bg-gray-700 hover:bg-gray-600'
            }`}
            title={isScreenSharing ? 'Stop Sharing' : 'Share Screen'}
          >
            {isScreenSharing ? (
              <MonitorOff className="w-6 h-6" />
            ) : (
              <Monitor className="w-6 h-6" />
            )}
          </button>

          <button
            onClick={endCall}
            className="p-4 rounded-full bg-red-600 hover:bg-red-700 transition-all"
            title="End Call"
          >
            <PhoneOff className="w-6 h-6" />
          </button>
        </div>
      </div>

      <style jsx>{`
        .mirror {
          transform: scaleX(-1);
        }
      `}</style>
    </div>
  )
}
