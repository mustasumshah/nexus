import React, { useState, useEffect, useRef } from 'react';
import { Camera, CameraOff, Mic, MicOff, PhoneOff, MonitorUp, Users } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export const VideoCallPage: React.FC = () => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isCallActive, setIsCallActive] = useState(true);
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);

  // Initialize camera
  useEffect(() => {
    if (isCallActive && !isScreenSharing) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
          setLocalStream(stream);
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
          
          // Apply initial states
          stream.getAudioTracks().forEach(track => track.enabled = !isMuted);
          stream.getVideoTracks().forEach(track => track.enabled = !isVideoOff);
        })
        .catch(err => console.error("Error accessing media devices.", err));
    }

    return () => {
      // Cleanup streams on unmount
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isCallActive]);

  // Handle Mute Toggle
  useEffect(() => {
    if (localStream) {
      localStream.getAudioTracks().forEach(track => track.enabled = !isMuted);
    }
  }, [isMuted, localStream]);

  // Handle Video Toggle
  useEffect(() => {
    if (localStream && !isScreenSharing) {
      localStream.getVideoTracks().forEach(track => track.enabled = !isVideoOff);
    }
  }, [isVideoOff, localStream, isScreenSharing]);

  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }
        setIsScreenSharing(true);
        setIsVideoOff(false); // Screen share inherently uses video track

        // Listen for user stopping screen share via browser UI
        screenStream.getVideoTracks()[0].onended = () => {
          stopScreenShare();
        };
      } catch (err) {
        console.error("Error sharing screen", err);
      }
    } else {
      stopScreenShare();
    }
  };

  const stopScreenShare = () => {
    setIsScreenSharing(false);
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
      // Reapply camera state
      localStream.getVideoTracks().forEach(track => track.enabled = !isVideoOff);
    }
  };

  const handleEndCall = () => {
    setIsCallActive(false);
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }
  };

  const handleRejoin = () => {
    setIsCallActive(true);
    setIsMuted(false);
    setIsVideoOff(false);
    setIsScreenSharing(false);
  };

  if (!isCallActive) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] animate-fade-in">
        <div className="p-4 bg-gray-100 rounded-full mb-4">
          <PhoneOff size={48} className="text-gray-500" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Call Ended</h2>
        <p className="text-gray-600 mb-6">The video call has been disconnected.</p>
        <Button onClick={handleRejoin}>Rejoin Call</Button>
      </div>
    );
  }

  return (
    <div className="h-[80vh] flex flex-col bg-gray-900 rounded-xl overflow-hidden animate-fade-in relative">
      <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/60 to-transparent z-10 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="bg-red-500 w-2 h-2 rounded-full animate-pulse"></span>
          <span className="text-white font-medium">00:15:23</span>
        </div>
        <div className="bg-black/40 px-3 py-1 rounded-md flex items-center gap-2 text-white text-sm">
          <Users size={16} />
          <span>2 Participants</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row p-4 gap-4 pt-16">
        <div className="flex-1 bg-gray-800 rounded-lg overflow-hidden relative border border-gray-700">
          <img 
            src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=1200" 
            alt="Remote Participant" 
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-4 left-4 bg-black/60 px-3 py-1 rounded-md text-white text-sm backdrop-blur-sm">
            Sarah Jenkins (Investor)
          </div>
        </div>

        <div className="w-full md:w-64 h-48 md:h-full bg-gray-800 rounded-lg overflow-hidden relative border border-gray-700 flex items-center justify-center">
          {isVideoOff && !isScreenSharing ? (
            <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center text-xl text-white font-bold">
              ME
            </div>
          ) : (
            <video 
              ref={localVideoRef}
              autoPlay 
              playsInline 
              muted 
              className={`w-full h-full object-cover ${isScreenSharing ? '' : 'scale-x-[-1]'}`}
            />
          )}
          <div className="absolute bottom-2 left-2 bg-black/60 px-2 py-1 rounded text-white text-xs backdrop-blur-sm flex items-center gap-1">
            {isMuted && <MicOff size={12} className="text-red-400" />}
            You {isScreenSharing ? '(Sharing Screen)' : ''}
          </div>
        </div>
      </div>

      <div className="h-20 bg-gray-950 flex items-center justify-center gap-4 px-4">
        <button 
          onClick={() => setIsMuted(!isMuted)}
          className={`p-4 rounded-full transition-colors ${isMuted ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-gray-700 hover:bg-gray-600 text-white'}`}
          title={isMuted ? "Unmute Audio" : "Mute Audio"}
        >
          {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
        </button>

        <button 
          onClick={() => setIsVideoOff(!isVideoOff)}
          className={`p-4 rounded-full transition-colors ${isVideoOff ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-gray-700 hover:bg-gray-600 text-white'}`}
          title={isVideoOff ? "Turn on Camera" : "Turn off Camera"}
          disabled={isScreenSharing}
        >
          {isVideoOff ? <CameraOff size={24} /> : <Camera size={24} />}
        </button>

        <button 
          onClick={toggleScreenShare}
          className={`p-4 rounded-full transition-colors ${isScreenSharing ? 'bg-primary-600 hover:bg-primary-700 text-white' : 'bg-gray-700 hover:bg-gray-600 text-white'}`}
          title={isScreenSharing ? "Stop Screen Share" : "Share Screen"}
        >
          <MonitorUp size={24} />
        </button>

        <button 
          onClick={handleEndCall}
          className="p-4 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors ml-4"
          title="End Call"
        >
          <PhoneOff size={24} />
        </button>
      </div>
    </div>
  );
};
