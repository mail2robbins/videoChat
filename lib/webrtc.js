// WebRTC Configuration with free STUN/TURN servers
export const ICE_SERVERS = {
  iceServers: [
    // Google's public STUN servers
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
    { urls: 'stun:stun4.l.google.com:19302' },
    
    // OpenRelay free TURN server
    {
      urls: 'turn:openrelay.metered.ca:80',
      username: 'openrelayproject',
      credential: 'openrelayproject',
    },
    {
      urls: 'turn:openrelay.metered.ca:443',
      username: 'openrelayproject',
      credential: 'openrelayproject',
    },
    {
      urls: 'turn:openrelay.metered.ca:443?transport=tcp',
      username: 'openrelayproject',
      credential: 'openrelayproject',
    },
  ],
  iceCandidatePoolSize: 10,
}

export class WebRTCService {
  constructor() {
    this.peerConnection = null
    this.localStream = null
    this.remoteStream = null
    this.screenStream = null
    this.socket = null
    this.roomId = null
    this.isInitiator = false
    this.onRemoteStreamCallback = null
    this.onLocalStreamCallback = null
    this.onScreenStreamCallback = null
    this.onConnectionStateChangeCallback = null
  }

  setSocket(socket) {
    this.socket = socket
  }

  setRoomId(roomId) {
    this.roomId = roomId
  }

  setIsInitiator(isInitiator) {
    this.isInitiator = isInitiator
  }

  onRemoteStream(callback) {
    this.onRemoteStreamCallback = callback
  }

  onLocalStream(callback) {
    this.onLocalStreamCallback = callback
  }

  onScreenStream(callback) {
    this.onScreenStreamCallback = callback
  }

  onConnectionStateChange(callback) {
    this.onConnectionStateChangeCallback = callback
  }

  async initializePeerConnection() {
    try {
      // Don't recreate if peer connection already exists
      if (this.peerConnection) {
        console.log('Peer connection already exists, reusing it')
        return this.peerConnection
      }

      console.log('Creating new peer connection')
      this.peerConnection = new RTCPeerConnection(ICE_SERVERS)

      // Handle ICE candidates
      this.peerConnection.onicecandidate = (event) => {
        if (event.candidate && this.socket) {
          console.log('Sending ICE candidate:', event.candidate.type)
          this.socket.emit('ice-candidate', {
            roomId: this.roomId,
            candidate: event.candidate,
          })
        } else if (!event.candidate) {
          console.log('ICE gathering complete')
        }
      }

      // Handle remote stream
      this.peerConnection.ontrack = (event) => {
        console.log('Received remote track:', event.track.kind, 'enabled:', event.track.enabled)
        if (!this.remoteStream) {
          this.remoteStream = new MediaStream()
        }
        this.remoteStream.addTrack(event.track)
        if (this.onRemoteStreamCallback) {
          this.onRemoteStreamCallback(this.remoteStream)
        }
      }

      // Handle connection state changes
      this.peerConnection.onconnectionstatechange = () => {
        console.log('Connection state changed to:', this.peerConnection.connectionState)
        if (this.onConnectionStateChangeCallback) {
          this.onConnectionStateChangeCallback(this.peerConnection.connectionState)
        }
      }

      // Handle ICE connection state changes
      this.peerConnection.oniceconnectionstatechange = () => {
        console.log('ICE connection state:', this.peerConnection.iceConnectionState)
      }

      // Handle signaling state changes
      this.peerConnection.onsignalingstatechange = () => {
        console.log('Signaling state:', this.peerConnection.signalingState)
      }

      // Add local stream tracks to peer connection
      if (this.localStream) {
        console.log('Adding local tracks to peer connection')
        this.localStream.getTracks().forEach((track) => {
          console.log('Adding track:', track.kind, 'enabled:', track.enabled)
          this.peerConnection.addTrack(track, this.localStream)
        })
      }

      return this.peerConnection
    } catch (error) {
      console.error('Error initializing peer connection:', error)
      throw error
    }
  }

  async getLocalStream(constraints = { video: true, audio: true }) {
    try {
      // Check if mediaDevices API is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        const isSecureContext = window.isSecureContext
        const protocol = window.location.protocol
        
        let errorMessage = 'Camera/microphone access is not available. '
        
        if (!isSecureContext || protocol === 'http:') {
          errorMessage += 
            'Mobile devices require HTTPS. ' +
            'Please run generate-cert.ps1 on your server and access via https://. ' +
            'See HTTPS_SETUP.md for instructions.'
        } else {
          errorMessage += 
            'Your browser does not support camera/microphone access. ' +
            'Please use a modern browser (Chrome, Firefox, Safari, Edge).'
        }
        
        throw new Error(errorMessage)
      }

      this.localStream = await navigator.mediaDevices.getUserMedia(constraints)
      if (this.onLocalStreamCallback) {
        this.onLocalStreamCallback(this.localStream)
      }
      return this.localStream
    } catch (error) {
      console.error('Error getting local stream:', error)
      throw error
    }
  }

  async createOffer() {
    try {
      if (!this.peerConnection) {
        await this.initializePeerConnection()
      }

      console.log('Creating offer...')
      const offer = await this.peerConnection.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
      })

      await this.peerConnection.setLocalDescription(offer)
      console.log('Local description set (offer)')

      if (this.socket) {
        console.log('Sending offer to room:', this.roomId)
        this.socket.emit('offer', {
          roomId: this.roomId,
          offer: offer,
        })
      }

      return offer
    } catch (error) {
      console.error('Error creating offer:', error)
      throw error
    }
  }

  async handleOffer(offer) {
    try {
      if (!this.peerConnection) {
        await this.initializePeerConnection()
      }

      console.log('Handling offer, setting remote description')
      await this.peerConnection.setRemoteDescription(new RTCSessionDescription(offer))
      console.log('Remote description set (offer)')

      console.log('Creating answer...')
      const answer = await this.peerConnection.createAnswer()
      await this.peerConnection.setLocalDescription(answer)
      console.log('Local description set (answer)')

      if (this.socket) {
        console.log('Sending answer to room:', this.roomId)
        this.socket.emit('answer', {
          roomId: this.roomId,
          answer: answer,
        })
      }

      return answer
    } catch (error) {
      console.error('Error handling offer:', error)
      throw error
    }
  }

  async handleAnswer(answer) {
    try {
      if (this.peerConnection) {
        console.log('Handling answer, setting remote description')
        await this.peerConnection.setRemoteDescription(new RTCSessionDescription(answer))
        console.log('Remote description set (answer)')
      } else {
        console.error('Cannot handle answer: peer connection does not exist')
      }
    } catch (error) {
      console.error('Error handling answer:', error)
      throw error
    }
  }

  async handleIceCandidate(candidate) {
    try {
      if (this.peerConnection) {
        console.log('Adding ICE candidate:', candidate.type)
        await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate))
      } else {
        console.error('Cannot add ICE candidate: peer connection does not exist')
      }
    } catch (error) {
      console.error('Error handling ICE candidate:', error)
      throw error
    }
  }

  async startScreenShare() {
    try {
      // Check if peer connection exists
      if (!this.peerConnection) {
        throw new Error('Peer connection not established. Please wait for the call to connect.')
      }

      // Check if screen sharing API is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
        throw new Error(
          'Screen sharing is not supported on this device/browser. ' +
          'Please use a desktop browser (Chrome, Firefox, Edge, Safari 13+).'
        )
      }

      this.screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          cursor: 'always',
        },
        audio: false,
      })

      // Replace video track with screen share track
      const screenTrack = this.screenStream.getVideoTracks()[0]
      const sender = this.peerConnection
        .getSenders()
        .find((s) => s.track && s.track.kind === 'video')

      if (sender) {
        sender.replaceTrack(screenTrack)
      }

      // Handle screen share stop
      screenTrack.onended = () => {
        this.stopScreenShare()
      }

      // Notify callback with screen stream to update local video
      if (this.onLocalStreamCallback) {
        this.onLocalStreamCallback(this.screenStream)
      }

      if (this.onScreenStreamCallback) {
        this.onScreenStreamCallback(this.screenStream)
      }

      return this.screenStream
    } catch (error) {
      console.error('Error starting screen share:', error)
      throw error
    }
  }

  async stopScreenShare() {
    try {
      if (this.screenStream) {
        this.screenStream.getTracks().forEach((track) => track.stop())
        this.screenStream = null
      }

      // Replace screen share track with camera track
      if (this.localStream && this.peerConnection) {
        const videoTrack = this.localStream.getVideoTracks()[0]
        const sender = this.peerConnection
          .getSenders()
          .find((s) => s.track && s.track.kind === 'video')

        if (sender && videoTrack) {
          sender.replaceTrack(videoTrack)
        }
      }

      // Restore local video to camera feed
      if (this.onLocalStreamCallback && this.localStream) {
        this.onLocalStreamCallback(this.localStream)
      }

      if (this.onScreenStreamCallback) {
        this.onScreenStreamCallback(null)
      }
    } catch (error) {
      console.error('Error stopping screen share:', error)
      throw error
    }
  }

  toggleAudio(enabled) {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((track) => {
        track.enabled = enabled
      })
    }
  }

  toggleVideo(enabled) {
    if (this.localStream) {
      this.localStream.getVideoTracks().forEach((track) => {
        track.enabled = enabled
      })
    }
  }

  cleanup() {
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop())
      this.localStream = null
    }

    if (this.screenStream) {
      this.screenStream.getTracks().forEach((track) => track.stop())
      this.screenStream = null
    }

    if (this.remoteStream) {
      this.remoteStream.getTracks().forEach((track) => track.stop())
      this.remoteStream = null
    }

    if (this.peerConnection) {
      this.peerConnection.close()
      this.peerConnection = null
    }
  }
}
