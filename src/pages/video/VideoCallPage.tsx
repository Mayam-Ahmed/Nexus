import React, { useState, useRef, useEffect } from 'react';
import { 
  Video, VideoOff, Mic, MicOff, PhoneOff, Monitor, 
  MessageSquare, Users, Settings, Phone, Maximize2
} from 'lucide-react';
import { Card, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';

const MOCK_CONTACTS = [
  { id: 'c1', name: 'Michael Chen', role: 'Investor', avatar: 'https://ui-avatars.com/api/?name=Michael+Chen&background=2563EB&color=fff', online: true },
  { id: 'c2', name: 'Sarah Williams', role: 'Investor', avatar: 'https://ui-avatars.com/api/?name=Sarah+Williams&background=0D9488&color=fff', online: true },
  { id: 'c3', name: 'Alex Rivera', role: 'Entrepreneur', avatar: 'https://ui-avatars.com/api/?name=Alex+Rivera&background=D97706&color=fff', online: false },
  { id: 'c4', name: 'Jessica Park', role: 'Entrepreneur', avatar: 'https://ui-avatars.com/api/?name=Jessica+Park&background=7C3AED&color=fff', online: true },
];

type CallState = 'idle' | 'calling' | 'active' | 'ended' | string;

export const VideoCallPage: React.FC = () => {
  const { user } = useAuth();
  const [callState, setCallState] = useState<CallState>('idle');
  const [selectedContact, setSelectedContact] = useState<typeof MOCK_CONTACTS[0] | null>(null);
  const [videoOn, setVideoOn] = useState(true);
  const [audioOn, setAudioOn] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMsg, setChatMsg] = useState('');
  const [chatMessages, setChatMessages] = useState<{ from: string; text: string; time: string }[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (callState === 'active') {
      timerRef.current = setInterval(() => setCallDuration(d => d + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      if (callState !== 'active') setCallDuration(0);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [callState]);

  const formatDuration = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const startCall = (contact: typeof MOCK_CONTACTS[0]) => {
    setSelectedContact(contact);
    setCallState('calling');
    setTimeout(() => setCallState('active'), 2000);
  };

  const endCall = () => {
    setCallState('ended');
    setTimeout(() => { setCallState('idle'); setSelectedContact(null); }, 2000);
  };

  const sendChat = () => {
    if (!chatMsg.trim()) return;
    setChatMessages(prev => [...prev, {
      from: user?.name || 'You',
      text: chatMsg,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);
    setChatMsg('');
    // Mock reply
    setTimeout(() => {
      setChatMessages(prev => [...prev, {
        from: selectedContact?.name || 'Contact',
        text: 'Got it, thanks!',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }, 1500);
  };

  if (callState === 'active' || callState === 'calling') {
    return (
      <div className="fixed inset-0 bg-gray-950 flex flex-col z-40">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-gray-900/80 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-white font-medium">
              {callState === 'calling' ? 'Calling...' : formatDuration(callDuration)}
            </span>
          </div>
          <div className="text-white font-semibold text-lg">
            {selectedContact?.name}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setChatOpen(o => !o)}
              className={`p-2 rounded-full transition ${chatOpen ? 'bg-primary-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>
              <MessageSquare size={18} />
            </button>
            <button className="p-2 rounded-full bg-gray-700 text-gray-300 hover:bg-gray-600">
              <Maximize2 size={18} />
            </button>
          </div>
        </div>

        {/* Main call area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Video area */}
          <div className="flex-1 relative flex items-center justify-center">
            {/* Remote video (mock) */}
            <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center relative">
              {callState === 'calling' ? (
                <div className="text-center">
                  <img src={selectedContact?.avatar} alt="" className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-white/20 animate-pulse" />
                  <p className="text-white text-xl font-semibold">{selectedContact?.name}</p>
                  <p className="text-gray-400 mt-2">Calling...</p>
                </div>
              ) : (
                <div className="text-center">
                  <img src={selectedContact?.avatar} alt="" className="w-32 h-32 rounded-full mx-auto mb-4 border-4 border-white/20" />
                  <p className="text-white text-xl font-semibold">{selectedContact?.name}</p>
                  <p className="text-gray-400 text-sm">{selectedContact?.role}</p>
                </div>
              )}

              {/* Screen share overlay */}
              {screenSharing && (
                <div className="absolute inset-0 bg-blue-900/30 flex items-center justify-center">
                  <div className="text-center text-white">
                    <Monitor size={48} className="mx-auto mb-2 text-blue-400" />
                    <p className="font-medium">Screen Sharing Active</p>
                    <p className="text-sm text-blue-300">Your screen is being shared</p>
                  </div>
                </div>
              )}
            </div>

            {/* Self video (PiP) */}
            <div className="absolute bottom-4 right-4 w-40 h-28 bg-gray-700 rounded-xl border-2 border-gray-600 overflow-hidden flex items-center justify-center">
              {videoOn ? (
                <div className="w-full h-full bg-gradient-to-br from-primary-800 to-primary-900 flex items-center justify-center">
                  <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'You')}&background=1D4ED8&color=fff`}
                    alt="You" className="w-14 h-14 rounded-full" />
                </div>
              ) : (
                <div className="flex flex-col items-center text-gray-400">
                  <VideoOff size={24} />
                  <span className="text-xs mt-1">Camera Off</span>
                </div>
              )}
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-white text-xs bg-black/50 px-2 py-0.5 rounded">
                You
              </div>
            </div>
          </div>

          {/* Chat panel */}
          {chatOpen && (
            <div className="w-72 bg-gray-900 flex flex-col border-l border-gray-700">
              <div className="p-4 border-b border-gray-700">
                <h3 className="text-white font-semibold text-sm">In-call Chat</h3>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {chatMessages.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center mt-8">No messages yet</p>
                ) : (
                  chatMessages.map((msg, i) => (
                    <div key={i} className={`flex flex-col ${msg.from === (user?.name || 'You') ? 'items-end' : 'items-start'}`}>
                      <span className="text-xs text-gray-500 mb-1">{msg.from}</span>
                      <div className={`px-3 py-2 rounded-xl max-w-[90%] text-sm ${
                        msg.from === (user?.name || 'You')
                          ? 'bg-primary-600 text-white' : 'bg-gray-700 text-gray-100'
                      }`}>{msg.text}</div>
                      <span className="text-xs text-gray-600 mt-1">{msg.time}</span>
                    </div>
                  ))
                )}
              </div>
              <div className="p-3 border-t border-gray-700 flex gap-2">
                <input value={chatMsg} onChange={e => setChatMsg(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendChat()}
                  placeholder="Type a message..." 
                  className="flex-1 bg-gray-800 text-white text-sm rounded-lg px-3 py-2 outline-none border border-gray-600 focus:border-primary-500" />
                <button onClick={sendChat} className="bg-primary-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-primary-700">
                  Send
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 py-6 bg-gray-900/80 backdrop-blur">
          <button onClick={() => setAudioOn(o => !o)}
            className={`p-4 rounded-full transition-all ${audioOn ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-red-600 text-white hover:bg-red-700'}`}
            title={audioOn ? 'Mute' : 'Unmute'}>
            {audioOn ? <Mic size={22} /> : <MicOff size={22} />}
          </button>
          <button onClick={() => setVideoOn(o => !o)}
            className={`p-4 rounded-full transition-all ${videoOn ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-red-600 text-white hover:bg-red-700'}`}
            title={videoOn ? 'Turn off camera' : 'Turn on camera'}>
            {videoOn ? <Video size={22} /> : <VideoOff size={22} />}
          </button>
          <button onClick={() => setScreenSharing(o => !o)}
            className={`p-4 rounded-full transition-all ${screenSharing ? 'bg-blue-600 text-white' : 'bg-gray-700 text-white hover:bg-gray-600'}`}
            title="Share screen">
            <Monitor size={22} />
          </button>
          <button onClick={endCall}
            className="p-4 rounded-full bg-red-600 text-white hover:bg-red-700 transition-all scale-110">
            <PhoneOff size={24} />
          </button>
        </div>
      </div>
    );
  }

  if (callState === 'ended') {
    return (
      <div className="fixed inset-0 bg-gray-950 flex items-center justify-center z-40">
        <div className="text-center text-white">
          <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <PhoneOff size={36} className="text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold">Call Ended</h2>
          <p className="text-gray-400 mt-2">Duration: {formatDuration(callDuration)}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Video Calls</h1>
        <p className="text-gray-600">Start a video call with investors or entrepreneurs</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {MOCK_CONTACTS.map(contact => (
          <Card key={contact.id} className="hover:shadow-md transition-shadow">
            <CardBody>
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img src={contact.avatar} alt={contact.name} className="w-14 h-14 rounded-full" />
                  <span className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${contact.online ? 'bg-green-400' : 'bg-gray-300'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900">{contact.name}</p>
                  <p className="text-sm text-gray-500">{contact.role}</p>
                  <p className="text-xs mt-1">{contact.online ? <span className="text-green-600">● Online</span> : <span className="text-gray-400">● Offline</span>}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button size="sm" className="flex-1" leftIcon={<Video size={16} />}
                  onClick={() => startCall(contact)} disabled={!contact.online}>
                  Video Call
                </Button>
                <Button size="sm" variant="outline" className="flex-1" leftIcon={<Phone size={16} />}
                  disabled={!contact.online}>
                  Audio Call
                </Button>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* Feature summary */}
      <Card>
        <CardBody>
          <h3 className="font-semibold text-gray-900 mb-3">Video Call Features</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: <Video size={20} className="text-primary-600" />, label: 'HD Video' },
              { icon: <Mic size={20} className="text-green-600" />, label: 'Audio Toggle' },
              { icon: <Monitor size={20} className="text-blue-600" />, label: 'Screen Share' },
              { icon: <MessageSquare size={20} className="text-purple-600" />, label: 'In-call Chat' },
            ].map((f, i) => (
              <div key={i} className="flex flex-col items-center gap-2 p-4 bg-gray-50 rounded-xl">
                {f.icon}
                <span className="text-sm font-medium text-gray-700">{f.label}</span>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
};
