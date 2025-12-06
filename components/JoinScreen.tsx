import React, { useState, useEffect } from 'react';
import { MessageSquare, ArrowRight, RefreshCw } from 'lucide-react';

interface JoinScreenProps {
  onJoin: (username: string, room: string, avatar: string) => void;
}

const JoinScreen: React.FC<JoinScreenProps> = ({ onJoin }) => {
  const [username, setUsername] = useState('');
  const [room, setRoom] = useState('');
  const [avatarSeed, setAvatarSeed] = useState('');
  const [error, setError] = useState('');

  // Generate initial random seed
  useEffect(() => {
    setAvatarSeed(Math.random().toString(36).substring(7));
  }, []);

  const generateNewAvatar = () => {
    setAvatarSeed(Math.random().toString(36).substring(7));
  };

  const getAvatarUrl = (seed: string) => {
    return `https://api.dicebear.com/9.x/avataaars/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !room.trim()) {
      setError('Both username and room name are required.');
      return;
    }
    onJoin(username.trim(), room.trim(), getAvatarUrl(avatarSeed));
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 p-4">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-slate-800 p-8 shadow-2xl border border-slate-700">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-600 shadow-lg shadow-primary-500/30">
            <MessageSquare className="h-8 w-8 text-white" />
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-white">
            StreamLine Chat
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Join a room to start chatting instantly
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {/* Avatar Selection */}
          <div className="flex flex-col items-center space-y-3">
            <span className="text-sm font-medium text-slate-300">Choose your Avatar</span>
            <div className="relative group">
              <div className="h-24 w-24 rounded-full overflow-hidden border-4 border-slate-700 bg-slate-600 shadow-lg">
                <img 
                  src={getAvatarUrl(avatarSeed)} 
                  alt="Avatar Preview" 
                  className="h-full w-full object-cover"
                />
              </div>
              <button
                type="button"
                onClick={generateNewAvatar}
                className="absolute bottom-0 right-0 rounded-full bg-primary-600 p-2 text-white shadow-lg hover:bg-primary-500 hover:scale-110 transition-all border border-slate-800"
                title="Randomize Avatar"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-slate-300">
                Username
              </label>
              <div className="mt-1">
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3 text-white placeholder-slate-400 focus:border-primary-500 focus:bg-slate-700 focus:outline-none focus:ring-1 focus:ring-primary-500 transition-all"
                  placeholder="e.g. Alex"
                />
              </div>
            </div>

            <div>
              <label htmlFor="room" className="block text-sm font-medium text-slate-300">
                Room Name
              </label>
              <div className="mt-1">
                <input
                  id="room"
                  name="room"
                  type="text"
                  required
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  className="block w-full rounded-lg border border-slate-600 bg-slate-700 px-4 py-3 text-white placeholder-slate-400 focus:border-primary-500 focus:bg-slate-700 focus:outline-none focus:ring-1 focus:ring-primary-500 transition-all"
                  placeholder="e.g. General"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-md bg-red-900/50 p-3 text-sm text-red-200 border border-red-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="group flex w-full items-center justify-center rounded-lg bg-primary-600 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-primary-500 hover:shadow-lg hover:shadow-primary-500/25 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-slate-800"
          >
            Join Room
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default JoinScreen;