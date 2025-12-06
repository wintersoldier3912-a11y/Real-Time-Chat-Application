/**
 * NOTE: This is the server-side code.
 * To run this:
 * 1. Initialize a package.json: `npm init -y`
 * 2. Install dependencies: `npm install express socket.io cors`
 * 3. Run: `node index.js` (after compiling TS) or `ts-node index.ts`
 */

import express from 'express';
import http from 'http';
import { Server, Socket } from 'socket.io';
import cors from 'cors';

// Types duplicated here for standalone server execution without path alias issues
enum MessageType {
  USER = 'USER',
  SYSTEM = 'SYSTEM',
  PRIVATE = 'PRIVATE',
}

interface User {
  id: string;
  username: string;
  room: string;
  avatar: string;
}

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Allow all origins for simplicity in this demo
    methods: ["GET", "POST"]
  }
});

const users: Map<string, User> = new Map();

io.on('connection', (socket: Socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on('join_room', ({ username, room, avatar }: { username: string; room: string; avatar: string }) => {
    // Leave previous room if any
    const existingUser = users.get(socket.id);
    if (existingUser) {
      socket.leave(existingUser.room);
    }

    // Join new room
    socket.join(room);
    
    // Store user
    const newUser: User = { id: socket.id, username, room, avatar };
    users.set(socket.id, newUser);

    // Notify room of new user
    io.to(room).emit('system_message', {
      id: `sys-${Date.now()}`,
      type: MessageType.SYSTEM,
      text: `${username} has joined the room.`,
      username: 'System',
      timestamp: Date.now(),
    });

    // Update user list for the room
    broadcastUserList(room);
  });

  socket.on('send_message', ({ message, room }: { message: string; room: string }) => {
    const user = users.get(socket.id);
    if (user && user.room === room) {
      io.to(room).emit('new_message', {
        id: `msg-${Date.now()}-${Math.random()}`,
        type: MessageType.USER,
        text: message,
        username: user.username,
        avatar: user.avatar,
        timestamp: Date.now(),
        senderId: user.id,
      });
    }
  });

  socket.on('send_private_message', ({ to, message }: { to: string; message: string }) => {
    const sender = users.get(socket.id);
    const recipient = users.get(to);

    if (sender && recipient) {
      const msgPayload = {
        id: `msg-priv-${Date.now()}-${Math.random()}`,
        type: MessageType.PRIVATE,
        text: message,
        username: sender.username,
        avatar: sender.avatar,
        timestamp: Date.now(),
        senderId: sender.id,
        recipientId: recipient.id,
      };

      // Emit to recipient
      io.to(to).emit('private_message', msgPayload);
      
      // Emit back to sender (so they see it in their chat history)
      socket.emit('private_message', msgPayload);
    }
  });

  socket.on('typing', ({ isTyping, room }: { isTyping: boolean; room: string }) => {
    const user = users.get(socket.id);
    if (user && user.room === room) {
      socket.to(room).emit('user_typing', {
        username: user.username,
        isTyping,
      });
    }
  });

  socket.on('disconnect', () => {
    const user = users.get(socket.id);
    if (user) {
      // Notify room
      io.to(user.room).emit('system_message', {
        id: `sys-${Date.now()}`,
        type: MessageType.SYSTEM,
        text: `${user.username} left the room.`,
        username: 'System',
        timestamp: Date.now(),
      });

      users.delete(socket.id);
      broadcastUserList(user.room);
    }
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

function broadcastUserList(room: string) {
  const roomUsers = Array.from(users.values()).filter((u) => u.room === room);
  io.to(room).emit('user_list', roomUsers);
}

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`SERVER RUNNING ON PORT ${PORT}`);
});