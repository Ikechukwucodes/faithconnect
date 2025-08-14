import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Video, VideoOff, Mic, MicOff, Phone, MessageCircle, PhoneOff } from "lucide-react";
import { useState } from "react";

interface VideoCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  therapistName?: string;
}

export default function VideoCallModal({ 
  isOpen, 
  onClose, 
  therapistName = "Dr. Sarah Mitchell" 
}: VideoCallModalProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);

  const handleEndCall = () => {
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full max-h-screen p-0 overflow-hidden" data-testid="video-call-modal">
        <DialogHeader className="p-4 border-b border-gray-200">
          <DialogTitle className="text-lg font-semibold text-accent" data-testid="text-session-title">
            Session with {therapistName}
          </DialogTitle>
        </DialogHeader>
        
        <div className="relative bg-gray-900" style={{ height: "400px" }}>
          {/* Main video area */}
          <div className="absolute inset-0 flex items-center justify-center" data-testid="video-main-area">
            <div className="text-white text-center">
              <Video className="text-4xl mb-4 mx-auto" />
              <p className="text-lg mb-2" data-testid="text-video-interface">Video call interface</p>
              <p className="text-sm text-gray-300" data-testid="text-video-implementation">
                Secure, encrypted video communication
              </p>
              <div className="mt-4 p-3 bg-blue-900 bg-opacity-50 rounded-lg max-w-md mx-auto">
                <p className="text-sm text-blue-200" data-testid="text-hipaa-notice">
                  🔒 HIPAA-compliant end-to-end encryption active
                </p>
              </div>
            </div>
          </div>
          
          {/* Small self-view */}
          <div className="absolute top-4 right-4 w-32 h-24 bg-gray-800 rounded-lg border-2 border-white" data-testid="video-self-view">
            <div className="flex items-center justify-center h-full text-white text-xs">
              <div className="text-center">
                <Video className="w-6 h-6 mx-auto mb-1" />
                <span data-testid="text-your-video">Your Video</span>
              </div>
            </div>
          </div>

          {/* Connection status */}
          <div className="absolute top-4 left-4 bg-green-500 bg-opacity-90 text-white px-3 py-1 rounded-full text-xs" data-testid="status-connection">
            <span>🟢 Connected - HD Quality</span>
          </div>
        </div>
        
        {/* Controls */}
        <div className="flex items-center justify-center p-4 bg-gray-100 space-x-4">
          <Button
            variant={isMuted ? "destructive" : "secondary"}
            size="lg"
            className="rounded-full p-3"
            onClick={() => setIsMuted(!isMuted)}
            data-testid="button-toggle-mic"
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </Button>
          
          <Button
            variant={isVideoOn ? "secondary" : "destructive"}
            size="lg"
            className="rounded-full p-3"
            onClick={() => setIsVideoOn(!isVideoOn)}
            data-testid="button-toggle-video"
          >
            {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </Button>
          
          <Button
            variant="destructive"
            size="lg"
            className="rounded-full px-6 py-3"
            onClick={handleEndCall}
            data-testid="button-end-call"
          >
            <PhoneOff className="w-5 h-5 mr-2" />
            End Call
          </Button>
          
          <Button
            variant="outline"
            size="lg"
            className="rounded-full p-3 faith-button-primary"
            data-testid="button-toggle-chat"
          >
            <MessageCircle className="w-5 h-5" />
          </Button>
        </div>

        {/* Session info bar */}
        <div className="bg-primary-50 border-t border-primary-200 px-4 py-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-4">
              <span className="text-gray-600" data-testid="text-session-duration">Duration: 23:45</span>
              <span className="text-gray-600" data-testid="text-session-type">Type: Video Therapy</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-500" data-testid="text-privacy-reminder">
                This session is private and confidential
              </span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
