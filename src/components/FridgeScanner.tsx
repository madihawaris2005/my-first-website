import React, { useRef, useState } from 'react';
import { Camera, RefreshCw, Upload, X } from 'lucide-react';
import { SAMPLE_FRIDGES, SampleFridgePreset } from '../data/starterRecipes';

interface FridgeScannerProps {
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  previewUrl: string | null;
  fridgeSummary: string;
  isAnalyzing: boolean;
  errorMessage: string | null;
  onDismissError: () => void;
  onFileSelected: (file: Blob) => void;
  onSampleSelect: (preset: SampleFridgePreset) => void;
}

export const FridgeScanner: React.FC<FridgeScannerProps> = ({
  fileInputRef,
  previewUrl,
  fridgeSummary,
  isAnalyzing,
  errorMessage,
  onDismissError,
  onFileSelected,
  onSampleSelect,
}) => {
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [activeImageError, setActiveImageError] = useState(false);

  const displayImage =
    previewUrl || '/src/assets/images/sample_fridge_weeknight_1797098266371.jpg';

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setActiveImageError(false);
      onFileSelected(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setActiveImageError(false);
      onFileSelected(file);
    }
    e.target.value = '';
  };

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const openWebcamOrCapture = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      cameraInputRef.current?.click();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraModalOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      cameraInputRef.current?.click();
    }
  };

  const captureFromWebcam = () => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 960;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setCameraError('Unable to capture frame from camera.');
      return;
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        stopCameraStream();
        setCameraModalOpen(false);
        if (blob) {
          setActiveImageError(false);
          onFileSelected(blob);
        }
      },
      'image/jpeg',
      0.88
    );
  };

  const closeWebcam = () => {
    stopCameraStream();
    setCameraModalOpen(false);
  };

  return (
    <section
      id="scanner"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 lg:pt-12 lg:pb-16"
    >
      {errorMessage && (
        <div
          role="alert"
          className="mb-6 flex items-start justify-between gap-4 rounded-xl border border-[#DC2626]/25 bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
        >
          <div>
            <span className="font-semibold">Scan notice: </span>
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            aria-label="Dismiss notice"
            className="p-1 text-[#991B1B] hover:bg-[#FEE2E2] rounded cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between">
          <div>
            <p className="text-sm font-medium text-[#1B6B4A] mb-3">
              Visual Fridge Inventory &amp; Kitchen Guide
            </p>
            <h1
              className="font-display font-semibold tracking-tight text-[#141816] leading-[1.1] mb-4"
              style={{
                fontSize: 'clamp(2.25rem, 3.8vw, 3.35rem)',
                textWrap: 'balance',
              }}
            >
              Turn an open fridge into tonight’s dinner plan.
            </h1>
            <p className="text-base sm:text-lg text-[#525D57] leading-relaxed max-w-xl mb-7">
              Snap or upload a photograph of your refrigerator shelves. Crisper
              identifies every visible ingredient, filters recipes around your
              diet, and switches into a crisp large-text cooking view.
            </p>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`rounded-2xl border transition-colors p-5 sm:p-6 ${
                isDragging
                  ? 'border-[#1B6B4A] bg-[#1B6B4A]/5'
                  : 'border-[#D7DDD9] bg-white'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
                aria-label="Upload refrigerator photograph"
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                className="sr-only"
                aria-label="Take refrigerator photograph with camera"
              />

              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[46px] px-5 py-2.5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B6B4A] hover:bg-[#145339] disabled:opacity-60 text-white text-sm font-medium transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B6B4A]"
                >
                  <Upload className="w-4 h-4" />
                  <span>{isAnalyzing ? 'Analyzing Fridge...' : 'Upload Fridge Photo'}</span>
                </button>

                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={openWebcamOrCapture}
                  className="min-h-[46px] px-4 py-2.5 inline-flex items-center justify-center gap-2 rounded-xl border border-[#D7DDD9] bg-[#F7F8F7] hover:bg-[#EFF2F0] disabled:opacity-60 text-[#141816] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B6B4A]"
                >
                  <Camera className="w-4 h-4 text-[#525D57]" />
                  <span>Use Camera</span>
                </button>
              </div>

              <p className="mt-3 text-xs text-[#525D57]">
                Drag and drop a JPEG, PNG, or WEBP photo here, or test instantly
                with a sample fridge below.
              </p>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-[#E2E6E3]">
            <p className="text-xs font-medium text-[#525D57] mb-3">
              No fridge nearby? Analyze a sample photograph:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SAMPLE_FRIDGES.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => {
                    setActiveImageError(false);
                    onSampleSelect(preset);
                  }}
                  className="group flex items-center gap-3 p-2.5 rounded-xl border border-[#E2E6E3] bg-white hover:border-[#1B6B4A]/50 hover:bg-[#EFF2F0]/40 text-left transition-all disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B6B4A]"
                >
                  <img
                    src={preset.imageUrl}
                    alt={preset.label}
                    referrerPolicy="no-referrer"
                    className="w-14 h-12 rounded-lg object-cover shrink-0 bg-[#EFF2F0]"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#141816] group-hover:text-[#1B6B4A] transition-colors truncate">
                      {preset.label}
                    </div>
                    <div className="text-xs text-[#525D57] truncate">
                      {preset.subtitle}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 flex">
          <div className="relative w-full min-h-[340px] lg:min-h-[460px] rounded-2xl overflow-hidden border border-[#E2E6E3] bg-[#EFF2F0]">
            {!activeImageError ? (
              <img
                src={displayImage}
                alt="Open refrigerator contents prepared for ingredient scan"
                referrerPolicy="no-referrer"
                onError={() => setActiveImageError(true)}
                className="w-full h-full lg:h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-[#525D57]">
                <Camera className="w-10 h-10 mb-3 opacity-60" />
                <p className="text-sm font-medium text-[#141816]">
                  Fridge photo preview ready
                </p>
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent p-5 sm:p-6">
              <p className="text-xs font-medium text-white/80 mb-1">
                {previewUrl ? 'Current Fridge Scan' : 'Sample Preview · Ready to Scan'}
              </p>
              <p className="text-sm sm:text-base font-medium text-white leading-snug">
                {fridgeSummary}
              </p>
            </div>

            {isAnalyzing && (
              <div className="absolute inset-0 bg-[#141816]/65 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center text-white">
                <RefreshCw className="w-8 h-8 animate-spin mb-3 text-white" />
                <p className="font-display text-xl font-semibold mb-1">
                  Scanning shelves and drawers
                </p>
                <p className="text-sm text-white/80 max-w-xs">
                  Identifying visible ingredients, estimating freshness, and
                  matching recipes.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {cameraModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Camera capture"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-xl rounded-2xl bg-white border border-[#E2E6E3] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E6E3]">
              <h2 className="font-display text-lg font-semibold text-[#141816]">
                Snap Open Fridge
              </h2>
              <button
                type="button"
                onClick={closeWebcam}
                aria-label="Close camera"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-[#EFF2F0] text-[#525D57] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black aspect-video relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            </div>
            {cameraError && (
              <p className="px-5 pt-3 text-sm text-[#DC2626]">{cameraError}</p>
            )}
            <div className="flex items-center justify-end gap-3 px-5 py-4">
              <button
                type="button"
                onClick={closeWebcam}
                className="min-h-[42px] px-4 py-2 rounded-lg border border-[#D7DDD9] text-sm font-medium text-[#141816] hover:bg-[#EFF2F0] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={captureFromWebcam}
                className="min-h-[42px] px-5 py-2 rounded-lg bg-[#1B6B4A] hover:bg-[#145339] text-white text-sm font-medium cursor-pointer"
              >
                Capture &amp; Analyze
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
