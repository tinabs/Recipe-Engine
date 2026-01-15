
import React, { useRef, useState, useCallback } from 'react';
import { Camera, Upload, Check, Loader2, X } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (base64: string) => void;
  isProcessing: boolean;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, isProcessing }) => {
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setShowCamera(false);
      alert("Could not access camera. Please check permissions.");
    }
  };

  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setShowCamera(false);
  }, []);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg').split(',')[1];
        onCapture(base64);
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          const base64 = result.split(',')[1];
          onCapture(base64);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-full flex flex-col items-center gap-4">
      {showCamera ? (
        <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-10 flex gap-6">
            <button 
              onClick={stopCamera}
              className="p-4 bg-red-500 text-white rounded-full shadow-lg"
            >
              <X size={24} />
            </button>
            <button 
              onClick={capturePhoto}
              className="p-6 bg-white text-emerald-600 rounded-full shadow-xl border-4 border-emerald-100"
            >
              <Camera size={32} />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-4 w-full">
          <button
            disabled={isProcessing}
            onClick={startCamera}
            className="flex-1 min-w-[140px] flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 px-6 rounded-xl transition shadow-md disabled:opacity-50"
          >
            {isProcessing ? <Loader2 className="animate-spin" /> : <Camera size={20} />}
            <span>Take Photo</span>
          </button>
          
          <label className="flex-1 min-w-[140px] flex items-center justify-center gap-2 bg-white border-2 border-emerald-600 text-emerald-600 hover:bg-emerald-50 font-medium py-3 px-6 rounded-xl transition cursor-pointer shadow-sm">
            <Upload size={20} />
            <span>Upload Image</span>
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleFileUpload} 
              className="hidden" 
              disabled={isProcessing}
            />
          </label>
        </div>
      )}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default CameraCapture;
