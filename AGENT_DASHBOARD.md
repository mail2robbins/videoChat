# Agent Dashboard Feature

## Overview
The agent dashboard allows agents to view and join rooms created by customers in real-time.

## How It Works

### For Customers:
1. Go to the home page (`/`)
2. Select "Customer" as user type
3. Click "Create Room"
4. Customer is placed in a waiting room
5. Room appears in the agent dashboard automatically

### For Agents:
1. Go to the home page (`/`)
2. Select "Agent" as user type
3. Click "Go to Agent Dashboard"
4. View all available rooms with customers waiting
5. Click on any room card to join and connect with the customer

## Features

### Real-Time Updates
- Room list updates automatically when:
  - A customer creates a new room
  - An agent joins a room (removes it from the list)
  - A customer leaves a room

### Room Information
Each room card displays:
- **Room ID**: Unique identifier for the room
- **Participant Count**: Number of customers waiting
- **Time Created**: How long ago the room was created
- **Status**: Visual indicator showing room availability

### Server-Side Logic
- Only shows rooms with customers but no agents
- Automatically broadcasts room list updates to all connected clients
- Cleans up empty rooms automatically

## API Events

### Client → Server
- `get-available-rooms`: Request current list of available rooms
- `join-room`: Join a specific room

### Server → Client
- `available-rooms`: Broadcast updated list of available rooms (sent to all clients)

## File Structure
```
app/
  agent/
    page.js          # Agent dashboard UI
  room/
    [roomId]/
      page.js        # Video call room
server.js            # Socket.io server with room management
```

## Testing

1. **Open Browser 1 (Customer)**:
   - Go to `https://localhost:3001`
   - Select "Customer"
   - Click "Create Room"
   - Wait in the room

2. **Open Browser 2 (Agent)**:
   - Go to `https://localhost:3001`
   - Select "Agent"
   - Click "Go to Agent Dashboard"
   - You should see the customer's room in the list
   - Click on the room to join

3. **Verify Connection**:
   - Both users should see each other's video
   - Room should disappear from agent dashboard once joined
