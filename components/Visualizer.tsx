
import React, { useRef, useEffect } from 'react';

interface VisualizerProps {
  audioUrl: string | null;
  isPlaying: boolean;
}

const Visualizer: React.FC<VisualizerProps> = ({ audioUrl, isPlaying }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const animationIdRef = useRef<number>();

  useEffect(() => {
    if (!audioUrl || !canvasRef.current) return;

    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const analyzer = audioCtx.createAnalyser();
    analyzer.fftSize = 256;
    analyzerRef.current = analyzer;

    const audio = new Audio(audioUrl);
    audioRef.current = audio;
    const source = audioCtx.createMediaElementSource(audio);
    source.connect(analyzer);
    analyzer.connect(audioCtx.destination);

    const bufferLength = analyzer.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;

    const draw = () => {
      animationIdRef.current = requestAnimationFrame(draw);
      analyzer.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * canvas.height;
        ctx.fillStyle = `rgba(168, 85, 247, ${0.5 + (dataArray[i] / 512)})`;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 1;
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animationIdRef.current!);
      audioCtx.close();
    };
  }, [audioUrl]);

  return (
    <div className="w-full h-12 bg-gray-900/50 rounded-lg overflow-hidden flex items-center justify-center">
      {!audioUrl ? (
        <span className="text-gray-600 text-sm font-medium">Ready to visualize...</span>
      ) : (
        <canvas ref={canvasRef} width={600} height={48} className="w-full h-full" />
      )}
    </div>
  );
};

export default Visualizer;
