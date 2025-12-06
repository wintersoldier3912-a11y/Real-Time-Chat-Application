import React, { useState, useEffect, useRef } from 'react';
import { Send, Users, LogOut, MessageSquare, Hash, X, Lock, Wifi, WifiOff } from 'lucide-react';
import { Message, User, MessageType } from '../types';

interface ChatInterfaceProps {
  room: string;
  username: string;
  messages: Message[];
  users: User[];
  typingUsers: string[];
  onSendMessage: (msg: string) => void;
  onSendPrivateMessage: (toUser: string, msg: string) => void;
  onTyping: (isTyping: boolean) => void;
  onLeave: () => void;
  isReconnecting: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  room,
  username,
  messages,
  users,
  typingUsers,
  onSendMessage,
  onSendPrivateMessage,
  onTyping,
  onLeave,
  isReconnecting,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [showUsersMobile, setShowUsersMobile] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showReconnected, setShowReconnected] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevReconnecting = useRef(isReconnecting);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, typingUsers]);

  // Handle reconnection success toast
  useEffect(() => {
    if (prevReconnecting.current && !isReconnecting) {
      setShowReconnected(true);
      const timer = setTimeout(() => {
        setShowReconnected(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
    prevReconnecting.current = isReconnecting;
  }, [isReconnecting]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    
    // Emit typing event (only for public room chat for now)
    if (!selectedUser) {
      onTyping(true);

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = setTimeout(() => {
        onTyping(false);
      }, 1000);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !isReconnecting) {
      if (selectedUser) {
        onSendPrivateMessage(selectedUser.id, inputValue.trim());
      } else {
        onSendMessage(inputValue.trim());
      }
      setInputValue('');
      onTyping(false);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    }
  };

  const handleUserClick = (user: User) => {
    if (user.username !== username) {
      setSelectedUser(user);
      setShowUsersMobile(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-900 relative">
      {/* Reconnection Status Banners */}
      {isReconnecting && (
        <div className="absolute top-0 left-0 w-full bg-red-600/90 text-white text-center py-2 text-sm font-bold z-50 shadow-lg backdrop-blur-sm flex items-center justify-center animate-in slide-in-from-top-full duration-300">
          <WifiOff className="w-4 h-4 mr-2 animate-pulse" />
          Connection lost. Reconnecting...
        </div>
      )}
      
      {showReconnected && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 bg-green-600/90 text-white px-6 py-2 rounded-full text-sm font-bold z-50 shadow-lg backdrop-blur-sm flex items-center justify-center animate-in fade-in slide-in-from-top-4 duration-500">
          <Wifi className="w-4 h-4 mr-2" />
          Reconnected!
        </div>
      )}

      {/* Sidebar - Desktop */}
      <div className="hidden w-72 flex-col border-r border-slate-700 bg-slate-800 md:flex">
        <div className="flex h-16 items-center px-6 border-b border-slate-700">
          <MessageSquare className="h-6 w-6 text-primary-500 mr-2" />
          <span className="font-bold text-lg text-white">StreamLine</span>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Current Room</h3>
            <div 
              className={`flex items-center px-3 py-3 rounded-lg cursor-pointer transition-colors ${!selectedUser ? 'bg-slate-700 text-white shadow-md' : 'text-slate-400 hover:bg-slate-700/50'}`}
              onClick={() => setSelectedUser(null)}
            >
              <div className="h-8 w-8 rounded-full bg-primary-900/50 flex items-center justify-center mr-3 border border-primary-500/30">
                <Hash className={`h-4 w-4 ${!selectedUser ? 'text-primary-400' : 'text-slate-400'}`} />
              </div>
              <span className="font-medium truncate">{room}</span>
            </div>
          </div>

          <div>
            <h3 className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
              <span>Online — {users.length}</span>
            </h3>
            <ul className="space-y-1">
              {users.map((user) => {
                const isMe = user.username === username;
                const isSelected = selectedUser?.id === user.id;
                
                return (
                  <li 
                    key={user.id} 
                    onClick={() => handleUserClick(user)}
                    className={`flex items-center px-2 py-2 rounded-lg transition-all cursor-pointer ${
                      isSelected 
                        ? 'bg-indigo-600/20 border border-indigo-500/50 text-indigo-100' 
                        : 'hover:bg-slate-700/50 text-slate-300'
                    } ${isMe ? 'cursor-default opacity-75' : ''}`}
                  >
                    <div className="relative mr-3">
                      <img 
                        src={user.avatar} 
                        alt={user.username} 
                        className={`h-8 w-8 rounded-full bg-slate-600 object-cover border-2 ${isSelected ? 'border-indigo-400' : 'border-transparent'}`}
                      />
                      <span className={`absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-slate-800 ${isSelected ? 'bg-indigo-400' : 'bg-green-500'}`} />
                    </div>
                    
                    <span className={`text-sm truncate flex-1 ${isMe ? 'font-medium' : ''}`}>
                      {user.username} {isMe && '(You)'}
                    </span>
                    {!isMe && isSelected && <Lock className="ml-2 h-3 w-3 text-indigo-400 flex-shrink-0" />}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="p-4 border-t border-slate-700">
          <button
            onClick={onLeave}
            className="flex w-full items-center justify-center rounded-lg border border-slate-600 bg-transparent px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Leave Room
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex flex-1 flex-col min-w-0 bg-slate-900 relative">
        {/* Mobile Header */}
        <header className="flex h-16 items-center justify-between border-b border-slate-700 bg-slate-800 px-4 md:hidden z-10">
          <div className="flex items-center">
            {selectedUser ? (
               <div className="flex items-center">
                 <img src={selectedUser.avatar} alt="User" className="h-8 w-8 rounded-full mr-2 border border-indigo-500/50" />
                 <span className="font-bold text-white truncate max-w-[120px]">{selectedUser.username}</span>
               </div>
            ) : (
               <div className="flex items-center">
                 <div className="h-8 w-8 rounded-full bg-primary-900/50 flex items-center justify-center mr-2 border border-primary-500/30">
                    <Hash className="h-4 w-4 text-primary-400" />
                 </div>
                 <span className="font-bold text-white truncate max-w-[120px]">{room}</span>
               </div>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowUsersMobile(!showUsersMobile)}
              className="p-2 rounded-md text-slate-400 hover:bg-slate-700 hover:text-white"
            >
              <Users className="h-5 w-5" />
            </button>
            <button
              onClick={onLeave}
              className="p-2 rounded-md text-slate-400 hover:bg-red-900/50 hover:text-red-400"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Mobile Users Dropdown */}
        {showUsersMobile && (
          <div className="absolute top-16 left-0 right-0 z-20 bg-slate-800 border-b border-slate-700 p-4 shadow-xl md:hidden animate-in slide-in-from-top-2">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Online Users ({users.length})</h3>
            <div className="flex flex-col gap-2">
               <div 
                  className={`flex items-center p-2 rounded cursor-pointer ${!selectedUser ? 'bg-slate-700 text-white' : 'bg-slate-700/30 text-slate-300'}`}
                  onClick={() => { setSelectedUser(null); setShowUsersMobile(false); }}
                >
                  <Hash className="h-4 w-4 mr-2" />
                  <span>Public Room</span>
                </div>
              {users.map((user) => {
                const isMe = user.username === username;
                return (
                  <div 
                    key={user.id} 
                    onClick={() => handleUserClick(user)}
                    className={`flex items-center space-x-2 text-sm p-2 rounded cursor-pointer ${
                      selectedUser?.id === user.id ? 'bg-indigo-900/30 text-indigo-300 border border-indigo-500/30' : 'bg-slate-700/30 text-slate-300'
                    }`}
                  >
                    <img src={user.avatar} className="h-6 w-6 rounded-full bg-slate-600" alt={user.username}/>
                    <span className="truncate">{user.username} {isMe && '(You)'}</span>
                    {selectedUser?.id === user.id && <Lock className="ml-auto h-3 w-3" />}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 sm:p-6 scroll-smooth">
          {messages.map((msg, index) => {
            if (msg.type === MessageType.SYSTEM) {
              return (
                <div key={msg.id} className="flex justify-center my-4">
                  <span className="bg-slate-800/80 text-slate-400 text-xs py-1 px-3 rounded-full border border-slate-700/50 shadow-sm backdrop-blur-sm">
                    {msg.text}
                  </span>
                </div>
              );
            }

            const isMe = msg.username === username;
            const isPrivate = msg.type === MessageType.PRIVATE;
            const showAvatar = !isMe;
            // Only show sender name if previous message wasn't from same user or was system/private type change
            const isSequence = index > 0 && messages[index - 1].username === msg.username && messages[index - 1].type === msg.type;

            return (
              <div
                key={msg.id}
                className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'} group`}
              >
                {/* Avatar for others */}
                {showAvatar && (
                  <div className={`mr-3 flex flex-col items-center justify-end pb-1 ${isSequence ? 'invisible' : ''}`}>
                    <img 
                      src={msg.avatar || `https://api.dicebear.com/9.x/avataaars/svg?seed=${msg.username}`} 
                      alt={msg.username} 
                      className="h-8 w-8 rounded-full bg-slate-700 border border-slate-600 shadow-sm"
                    />
                  </div>
                )}

                <div className={`flex flex-col max-w-[80%] sm:max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
                  {/* Sender Name (only if not sequence and not me) */}
                  {!isMe && !isSequence && (
                    <span className={`ml-1 mb-1 text-xs font-bold ${isPrivate ? 'text-indigo-300' : 'text-slate-400'}`}>
                      {msg.username}
                    </span>
                  )}

                  {/* Message Bubble */}
                  <div
                    className={`relative px-4 py-2 shadow-md transition-all ${
                      isMe
                        ? (isPrivate ? 'bg-indigo-600 text-white rounded-2xl rounded-tr-sm' : 'bg-primary-600 text-white rounded-2xl rounded-tr-sm')
                        : (isPrivate ? 'bg-slate-800 text-indigo-100 border border-indigo-500/30 rounded-2xl rounded-tl-sm' : 'bg-slate-800 text-slate-100 border border-slate-700 rounded-2xl rounded-tl-sm')
                    } ${isSequence ? 'mt-0.5' : ''}`}
                  >
                    {isPrivate && !isMe && (
                      <div className="absolute -top-2.5 -right-2 bg-indigo-500 text-[9px] px-1.5 py-0.5 rounded-full text-white font-bold uppercase tracking-wider shadow-sm flex items-center z-10 border border-slate-900">
                        <Lock className="w-2 h-2 mr-0.5" />
                        Private
                      </div>
                    )}
                    
                    {isMe && isPrivate && msg.recipientId && !isSequence && (
                       <div className="mb-1 text-[10px] font-bold text-indigo-200 opacity-90 flex items-center">
                          To: {users.find(u => u.id === msg.recipientId)?.username || 'Unknown'}
                          <Lock className="w-2 h-2 ml-1" />
                       </div>
                    )}

                    <p className="text-sm sm:text-base leading-relaxed break-words whitespace-pre-wrap">
                      {msg.text}
                    </p>
                  </div>
                  
                  {/* Timestamp */}
                  <div className={`mt-1 text-[10px] text-slate-500 ${isMe ? 'mr-1' : 'ml-1'} opacity-0 group-hover:opacity-100 transition-opacity`}>
                     {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>

                {/* Avatar for me (Optional: currently not showing my avatar next to my messages to keep it cleaner like standard apps, but code structure supports it if needed) */}
              </div>
            );
          })}
          
          {/* Typing Indicator Bubble */}
          {typingUsers.length > 0 && !selectedUser && (
             <div className="flex w-full justify-start items-end">
               <div className="mr-3 mb-1 w-8">
                 {/* Placeholder for alignment */}
               </div>
              <div className="bg-slate-800 border border-slate-700 rounded-2xl rounded-tl-sm px-4 py-3 shadow-md flex items-center space-x-1">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce duration-1000"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100 duration-1000"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200 duration-1000"></div>
                <span className="ml-2 text-xs text-slate-500 italic">
                  {typingUsers.length > 2 ? 'Several people are' : typingUsers.join(', ') + ' ' + (typingUsers.length === 1 ? 'is' : 'are')} typing...
                </span>
              </div>
             </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className={`p-4 backdrop-blur-md border-t transition-colors ${selectedUser ? 'bg-indigo-950/20 border-indigo-500/30' : 'bg-slate-800/50 border-slate-700'}`}>
          {selectedUser && (
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-xs font-semibold text-indigo-300 flex items-center">
                <Lock className="w-3 h-3 mr-1" />
                Private message to <img src={selectedUser.avatar} className="w-4 h-4 rounded-full mx-1" alt=""/> <span className="text-white">{selectedUser.username}</span>
              </span>
              <button 
                onClick={() => setSelectedUser(null)} 
                className="text-[10px] text-slate-400 hover:text-white bg-slate-800 px-2 py-0.5 rounded border border-slate-700 flex items-center hover:border-slate-500 transition-colors"
              >
                <X className="w-3 h-3 mr-1" />
                Cancel
              </button>
            </div>
          )}
          <form onSubmit={handleSubmit} className="flex space-x-3 max-w-5xl mx-auto">
            <input
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              disabled={isReconnecting}
              placeholder={isReconnecting ? "Reconnecting..." : selectedUser ? `Message @${selectedUser.username}...` : "Type a message..."}
              className={`flex-1 rounded-full border bg-slate-900 px-6 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-1 transition-all shadow-inner disabled:opacity-50 disabled:cursor-not-allowed ${
                selectedUser 
                ? 'border-indigo-500/50 focus:border-indigo-500 focus:ring-indigo-500' 
                : 'border-slate-600 focus:border-primary-500 focus:ring-primary-500'
              }`}
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isReconnecting}
              className={`group flex items-center justify-center rounded-full p-3 text-white shadow-lg transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 disabled:shadow-none ${
                selectedUser 
                ? 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/30' 
                : 'bg-primary-600 hover:bg-primary-500 shadow-primary-500/30'
              }`}
            >
              <Send className="h-5 w-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;