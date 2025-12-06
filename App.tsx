import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import JoinScreen from './components/JoinScreen';
import ChatInterface from './components/ChatInterface';
import { Message, User, TypingPayload, MessageType } from './types';

// Establish connection outside component to prevent multiple connections in Strict Mode
// In a production app, this might go in a Context Provider or strict cleanup in useEffect.
// Assuming backend is running on localhost:3001
const SERVER_URL = 'http://localhost:3001';

const App: React.FC = () => {
  const [connected, setConnected] = useState(false);
  const [room, setRoom] = useState('');
  const [username, setUsername] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [isReconnecting, setIsReconnecting] = useState(false);
  
  const socketRef = useRef<Socket | null>(null);
  // Store current user details to re-join on reconnection
  const currentUserRef = useRef<{ username: string; room: string; avatar: string } | null>(null);

  // Persistence: Save messages to localStorage whenever they change
  useEffect(() => {
    if (connected && room && username) {
      const key = `streamline_chat_${username}_${room}`;
      // Save last 500 messages to avoid hitting storage limits
      const history = messages.slice(-500);
      localStorage.setItem(key, JSON.stringify(history));
    }
  }, [messages, connected, room, username]);

  useEffect(() => {
    // Initialize socket connection
    socketRef.current = io(SERVER_URL, {
      autoConnect: false, // We connect only when user joins
      reconnection: true, // Enable auto-reconnection
    });

    const socket = socketRef.current;

    // Listeners
    socket.on('connect', () => {
      console.log('Connected to socket server');
      setIsReconnecting(false);
      
      // If we have user details, it means we are re-connecting (or initial connect after join)
      // We must re-emit join_room because the server sees a new socket ID
      if (currentUserRef.current) {
        socket.emit('join_room', currentUserRef.current);
      }
    });

    socket.on('disconnect', (reason) => {
      console.log('Disconnected from socket server:', reason);
      // Only show reconnecting state if we were actually logged in and it wasn't a manual disconnect
      if (currentUserRef.current) {
        setIsReconnecting(true);
      }
    });

    socket.on('connect_error', (err) => {
      console.error('Connection error:', err);
      // setIsReconnecting(true) is implied by the lack of 'connect' event, 
      // but 'disconnect' usually fires first.
    });

    socket.on('new_message', (message: Message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on('private_message', (message: Message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on('system_message', (message: Message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on('user_list', (userList: User[]) => {
      setUsers(userList);
    });

    socket.on('user_typing', ({ username: typerName, isTyping }: TypingPayload) => {
      setTypingUsers((prev) => {
        if (isTyping) {
          if (!prev.includes(typerName)) return [...prev, typerName];
          return prev;
        } else {
          return prev.filter((u) => u !== typerName);
        }
      });
    });

    return () => {
      socket.disconnect();
      socket.off('connect');
      socket.off('disconnect');
      socket.off('connect_error');
      socket.off('new_message');
      socket.off('private_message');
      socket.off('system_message');
      socket.off('user_list');
      socket.off('user_typing');
    };
  }, []);

  const handleJoin = (enteredUsername: string, enteredRoom: string, avatar: string) => {
    if (!socketRef.current) return;

    // Set user details in ref for reconnection logic
    const userDetails = { username: enteredUsername, room: enteredRoom, avatar };
    currentUserRef.current = userDetails;

    // Load history from localStorage
    const key = `streamline_chat_${enteredUsername}_${enteredRoom}`;
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        setMessages(JSON.parse(saved));
      } else {
        setMessages([]);
      }
    } catch (err) {
      console.error('Failed to load chat history:', err);
      setMessages([]);
    }

    // Connect triggers 'connect' listener which emits 'join_room'
    socketRef.current.connect();

    setUsername(enteredUsername);
    setRoom(enteredRoom);
    setConnected(true);
  };

  const handleSendMessage = (message: string) => {
    if (!socketRef.current) return;
    socketRef.current.emit('send_message', { message, room });
  };

  const handleSendPrivateMessage = (toUserId: string, message: string) => {
    if (!socketRef.current) return;
    socketRef.current.emit('send_private_message', { to: toUserId, message });
  };

  const handleTyping = (isTyping: boolean) => {
    if (!socketRef.current) return;
    socketRef.current.emit('typing', { isTyping, room });
  };

  const handleLeave = () => {
    // Clear current user ref first so disconnect listener doesn't trigger reconnection UI
    currentUserRef.current = null;
    
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
    
    setConnected(false);
    setMessages([]); // Clears UI state
    setUsers([]);
    setTypingUsers([]);
    setUsername('');
    setRoom('');
    setIsReconnecting(false);
  };

  if (!connected) {
    return <JoinScreen onJoin={handleJoin} />;
  }

  return (
    <ChatInterface
      room={room}
      username={username}
      messages={messages}
      users={users}
      typingUsers={typingUsers}
      onSendMessage={handleSendMessage}
      onSendPrivateMessage={handleSendPrivateMessage}
      onTyping={handleTyping}
      onLeave={handleLeave}
      isReconnecting={isReconnecting}
    />
  );
};

export default App;