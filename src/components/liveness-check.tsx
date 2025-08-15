'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { uploadSelfie } from '@/app/actions';
import { Loader2, Camera, ArrowLeft, RefreshCw } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { centerFace } from '@/ai/flows/center-face-flow';

interface LivenessCheckProps {
  phoneNumber: string;
  authToken: string;
  onUploadSuccess: (imageUrl: string) => void;
  onBack: () => void;
}

export default function LivenessCheck({ phoneNumber, authToken, onUploadSuccess, onBack }: LivenessCheckProps) {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [guidance, setGuidance] = useState<string>('Please position your face in the center.');
  const guidanceIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [isCentered, setIsCentered] = useState(false);

  const startCamera = useCallback(async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 400 }, height: { ideal: 400 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setIsCameraReady(true);
      setError(null);
      setCapturedImage(null);
    } catch (err) {
      console.error('Camera error:', err);
      setError('Could not access the camera. Please check your browser permissions.');
      setIsCameraReady(false);
    }
  }, []);

  const stopGuidance = useCallback(() => {
    if (guidanceIntervalRef.current) {
      clearInterval(guidanceIntervalRef.current);
      guidanceIntervalRef.current = null;
    }
  }, []);
  
  const startGuidance = useCallback(() => {
    stopGuidance();

    guidanceIntervalRef.current = setInterval(async () => {
        if (videoRef.current && canvasRef.current && !capturedImage) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            const context = canvas.getContext('2d');
            if (context) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg');

                try {
                    const result = await centerFace({ photoDataUri: dataUrl });
                    if (result.isCentered) {
                        setGuidance('Great, hold steady!');
                        setIsCentered(true);
                    } else {
                        setGuidance(result.guidance);
                        setIsCentered(false);
                    }
                } catch (e) {
                    console.error("Error from face centering flow:", e);
                    setGuidance('Please position your face in the center.');
                    setIsCentered(false);
                }
            }
        }
    }, 2000); // Check every 2 seconds
  }, [capturedImage, stopGuidance]);


  useEffect(() => {
    startCamera();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      stopGuidance();
    };
  }, [startCamera, stopGuidance]);

  useEffect(() => {
    if (isCameraReady && !capturedImage) {
      startGuidance();
    } else {
      stopGuidance();
    }
  }, [isCameraReady, capturedImage, startGuidance, stopGuidance]);

  const handleCapture = () => {
    setCountdown(3);
    const timer = setInterval(() => {
      setCountdown(prev => (prev !== null && prev > 1 ? prev - 1 : null));
    }, 1000);

    setTimeout(() => {
      clearInterval(timer);
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas) {
        const context = canvas.getContext('2d');
        if (context) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg');
          setCapturedImage(dataUrl);
          streamRef.current?.getTracks().forEach(track => track.stop());
          setIsCameraReady(false);
          stopGuidance();
        }
      }
    }, 3000);
  };
  
  const handleRetake = () => {
    setCapturedImage(null);
    setIsCentered(false);
    setGuidance('Please position your face in the center.');
    startCamera();
  };

  const handleUpload = async () => {
    if (!capturedImage) return;

    setIsUploading(true);
    const blob = await (await fetch(capturedImage)).blob();
    const file = new File([blob], "selfie.jpg", { type: "image/jpeg" });
    
    const formData = new FormData();
    formData.append('image', file);
    formData.append('username', phoneNumber);

    const result = await uploadSelfie(formData);
    setIsUploading(false);

    if (result.success && result.imageUrl) {
      toast({ title: 'Success', description: 'Selfie uploaded successfully.' });
      onUploadSuccess(result.imageUrl);
    } else {
      toast({ variant: 'destructive', title: 'Upload Failed', description: result.error });
      setError(result.error || 'An unknown error occurred.');
    }
  };

  return (
    <div className="space-y-4 text-center">
      {error && (
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="relative w-full aspect-square bg-muted rounded-lg overflow-hidden flex items-center justify-center">
        {capturedImage ? (
          <img src={capturedImage} alt="Captured selfie" className="object-cover w-full h-full" />
        ) : (
          <video ref={videoRef} className={`w-full h-full object-cover ${isCameraReady ? 'block' : 'hidden'}`} playsInline muted/>
        )}

        {!isCameraReady && !capturedImage && <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />}
        
        {isCameraReady && !capturedImage && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <div className="w-3/4 h-3/4 border-4 border-dashed rounded-full" style={{borderColor: isCentered ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.5)'}} />
                <p className="absolute bottom-4 bg-black/50 text-white px-2 py-1 rounded-md">{guidance}</p>
                {countdown !== null && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="text-white font-bold text-8xl">{countdown}</span>
                    </div>
                )}
            </div>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />

      {capturedImage ? (
        <div className="space-y-2">
           <Button onClick={handleUpload} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isUploading}>
            {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Camera className="mr-2 h-4 w-4" />}
            Confirm and Upload
          </Button>
          <Button onClick={handleRetake} variant="outline" className="w-full" disabled={isUploading}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Retake Photo
          </Button>
        </div>
      ) : (
        <Button onClick={handleCapture} className="w-full" disabled={!isCameraReady || countdown !== null || !isCentered}>
          <Camera className="mr-2 h-4 w-4" />
          {countdown !== null ? `Capturing...` : 'Take Selfie'}
        </Button>
      )}

      <Button variant="link" onClick={onBack} disabled={isUploading || countdown !== null}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Go Back
      </Button>
    </div>
  );
}
