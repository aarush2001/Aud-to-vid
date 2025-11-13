import React, { useRef, useEffect, useState, useCallback } from 'react';
import { AspectRatio, DraggableElement, VisualizerStyle, BackgroundType } from '../types';
import DraggableResizable from './DraggableResizable';
import useAudioAnalyzer from '../hooks/useAudioAnalyzer';

interface PreviewWindowProps {
    audioFile: File | null;
    logoUrl: string | null;
    backgroundUrl: string | null;
    visualizer: DraggableElement;
    setVisualizer: (element: DraggableElement) => void;
    logo: DraggableElement;
    setLogo: (element: DraggableElement) => void;
    aspectRatio: AspectRatio;
    visualizerStyle: VisualizerStyle;
    visualizerColor: string;
    backgroundColor: string;
    backgroundType: BackgroundType;
}

const PreviewWindow: React.FC<PreviewWindowProps> = ({
    audioFile,
    logoUrl,
    backgroundUrl,
    visualizer,
    setVisualizer,
    logo,
    setLogo,
    aspectRatio,
    visualizerStyle,
    visualizerColor,
    backgroundColor,
    backgroundType,
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const animationFrameId = useRef<number>();
    const { analyser, play, stop, isPlaying } = useAudioAnalyzer(audioFile);
    const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null);
    const [backgroundImage, setBackgroundImage] = useState<HTMLImageElement | null>(null);
    
    useEffect(() => {
        if (logoUrl) {
            const img = new Image();
            img.src = logoUrl;
            img.onload = () => setLogoImage(img);
        } else {
            setLogoImage(null);
        }
    }, [logoUrl]);

    useEffect(() => {
        if (backgroundUrl && backgroundType === 'image') {
            const img = new Image();
            img.src = backgroundUrl;
            img.onload = () => setBackgroundImage(img);
        } else {
            setBackgroundImage(null);
        }
    }, [backgroundUrl, backgroundType]);


    const getAspectRatioValue = useCallback(() => {
        const [width, height] = aspectRatio.split(':').map(Number);
        return width / height;
    }, [aspectRatio]);

    const draw = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) {
            animationFrameId.current = requestAnimationFrame(draw);
            return;
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw background
        if (backgroundType === 'image' && backgroundImage) {
            ctx.drawImage(backgroundImage, 0, 0, canvas.width, canvas.height);
        } else {
            ctx.fillStyle = backgroundColor;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        const bufferLength = analyser?.frequencyBinCount || 128;
        const dataArray = new Uint8Array(bufferLength);
        if(analyser) {
           analyser.getByteFrequencyData(dataArray);
        }

        const vX = (visualizer.position.x / 100) * canvas.width;
        const vY = (visualizer.position.y / 100) * canvas.height;
        const vWidth = (visualizer.size.width / 100) * canvas.width;
        const vHeight = (visualizer.size.height / 100) * canvas.height;

        ctx.save();
        ctx.translate(vX, vY);
        ctx.fillStyle = visualizerColor;
        ctx.strokeStyle = visualizerColor;

        switch (visualizerStyle) {
            case VisualizerStyle.BARS:
                if (analyser) analyser.getByteFrequencyData(dataArray);
                const barWidth = vWidth / bufferLength;
                for (let i = 0; i < bufferLength; i++) {
                    const barHeight = (dataArray[i] / 255) * vHeight;
                    ctx.fillRect(i * barWidth, vHeight - barHeight, barWidth - 1, barHeight);
                }
                break;
            case VisualizerStyle.LINE:
                if (analyser) analyser.getByteTimeDomainData(dataArray);
                ctx.lineWidth = 2;
                ctx.beginPath();
                const sliceWidth = vWidth / bufferLength;
                for (let i = 0; i < bufferLength; i++) {
                    const v = dataArray[i] / 128.0;
                    const y = v * (vHeight / 2);
                    if (i === 0) ctx.moveTo(0, y);
                    else ctx.lineTo(i * sliceWidth, y);
                }
                ctx.lineTo(vWidth, vHeight / 2);
                ctx.stroke();
                break;
            case VisualizerStyle.CIRCLE:
                if (analyser) analyser.getByteFrequencyData(dataArray);
                const centerX = vWidth / 2;
                const centerY = vHeight / 2;
                const radius = Math.min(vWidth, vHeight) / 4;
                for (let i = 0; i < bufferLength; i++) {
                    const rads = (Math.PI * 2) / bufferLength;
                    const barHeight = (dataArray[i] / 255) * radius * 1.5;
                    const x = centerX + Math.cos(rads * i) * radius;
                    const y = centerY + Math.sin(rads * i) * radius;
                    const x_end = centerX + Math.cos(rads * i) * (radius + barHeight);
                    const y_end = centerY + Math.sin(rads * i) * (radius + barHeight);
                    ctx.lineWidth = vWidth / bufferLength * 0.8;
                    ctx.beginPath();
                    ctx.moveTo(x, y);
                    ctx.lineTo(x_end, y_end);
                    ctx.stroke();
                }
                break;
            case VisualizerStyle.WAVE:
                 if (analyser) analyser.getByteTimeDomainData(dataArray);
                 ctx.lineWidth = 3;
                 ctx.beginPath();
                 const waveSliceWidth = vWidth / bufferLength;
                 for (let i = 0; i < bufferLength; i++) {
                     const v = dataArray[i] / 128.0;
                     const y = v * vHeight / 2;
                     if (i === 0) ctx.moveTo(0, y); else ctx.lineTo(i * waveSliceWidth, y);
                 }
                 ctx.stroke();
                 break;
            case VisualizerStyle.RADIAL_BARS:
                if (analyser) analyser.getByteFrequencyData(dataArray);
                const centerXR = vWidth / 2;
                const centerYR = vHeight / 2;
                const radiusR = Math.min(vWidth, vHeight) / 5;
                for (let i = 0; i < bufferLength; i++) {
                    const barHeight = (dataArray[i] / 255) * radiusR * 2;
                    const angle = (i / bufferLength) * 2 * Math.PI;
                    ctx.save();
                    ctx.translate(centerXR, centerYR);
                    ctx.rotate(angle);
                    ctx.fillRect(0, radiusR, vWidth / bufferLength, barHeight);
                    ctx.restore();
                }
                break;
            case VisualizerStyle.REFLECTED_BARS:
                if (analyser) analyser.getByteFrequencyData(dataArray);
                const barWidthR = vWidth / bufferLength;
                const midY = vHeight / 2;
                for (let i = 0; i < bufferLength; i++) {
                    const barHeight = (dataArray[i] / 255) * (vHeight / 2);
                    ctx.fillRect(i * barWidthR, midY - barHeight, barWidthR - 1, barHeight);
                    ctx.fillRect(i * barWidthR, midY, barWidthR - 1, barHeight);
                }
                break;
            case VisualizerStyle.FLOWER:
                 if (analyser) analyser.getByteFrequencyData(dataArray);
                 const centerXF = vWidth / 2;
                 const centerYF = vHeight / 2;
                 const radiusF = Math.min(vWidth, vHeight) / 6;
                 ctx.lineWidth = 2;
                 for (let i = 0; i < bufferLength; i += 4) {
                     const barHeight = (dataArray[i] / 255) * radiusF * 3;
                     const angle = (i / bufferLength) * Math.PI * 2;
                     const x = centerXF + Math.cos(angle) * (radiusF);
                     const y = centerYF + Math.sin(angle) * (radiusF);
                     const x_end = centerXF + Math.cos(angle) * (radiusF + barHeight);
                     const y_end = centerYF + Math.sin(angle) * (radiusF + barHeight);
                     ctx.beginPath();
                     ctx.moveTo(x, y);
                     ctx.quadraticCurveTo( (x+x_end)/2 + Math.cos(angle+Math.PI/2)*barHeight*0.5, (y+y_end)/2 + Math.sin(angle+Math.PI/2)*barHeight*0.5, x_end, y_end);
                     ctx.quadraticCurveTo( (x+x_end)/2 - Math.cos(angle+Math.PI/2)*barHeight*0.5, (y+y_end)/2 - Math.sin(angle+Math.PI/2)*barHeight*0.5, x, y);
                     ctx.fill();
                 }
                 break;
            case VisualizerStyle.DOTS:
                if (analyser) analyser.getByteFrequencyData(dataArray);
                const cols = 16;
                const rows = 8;
                const dotWidth = vWidth / cols;
                const dotHeight = vHeight / rows;
                for (let i = 0; i < rows; i++) {
                    for (let j = 0; j < cols; j++) {
                        const index = Math.min(bufferLength - 1, Math.floor((i * cols + j) / (rows * cols) * bufferLength));
                        const radius = (dataArray[index] / 255) * Math.min(dotWidth, dotHeight) * 0.5;
                        ctx.beginPath();
                        ctx.arc(j * dotWidth + dotWidth / 2, i * dotHeight + dotHeight / 2, radius, 0, 2 * Math.PI);
                        ctx.fill();
                    }
                }
                break;
            case VisualizerStyle.SPIRAL:
                if (analyser) analyser.getByteFrequencyData(dataArray);
                const centerXS = vWidth / 2;
                const centerYS = vHeight / 2;
                const maxRadius = Math.min(vWidth, vHeight) / 2;
                ctx.beginPath();
                for (let i = 0; i < bufferLength; i++) {
                    const angle = 0.1 * i;
                    const r = maxRadius * (dataArray[i] / 255) * (i/bufferLength);
                    const x = centerXS + r * Math.cos(angle);
                    const y = centerYS + r * Math.sin(angle);
                    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
                }
                ctx.stroke();
                break;
            case VisualizerStyle.SYMMETRIC_WAVE:
                if (analyser) analyser.getByteTimeDomainData(dataArray);
                const midYS = vHeight / 2;
                ctx.lineWidth = 2;
                ctx.beginPath();
                const sliceWidthS = vWidth / bufferLength;
                for(let i = 0; i < bufferLength; i++) {
                    const v = dataArray[i] / 128.0;
                    const y = (v - 1) * (vHeight/4); // scale amplitude
                    if(i === 0) ctx.moveTo(0, midYS + y);
                    else ctx.lineTo(i * sliceWidthS, midYS + y);
                }
                ctx.lineTo(vWidth, midYS);
                ctx.moveTo(0, midYS);
                 for(let i = 0; i < bufferLength; i++) {
                    const v = dataArray[i] / 128.0;
                    const y = (v - 1) * (vHeight/4);
                    if(i === 0) ctx.moveTo(0, midYS - y);
                    else ctx.lineTo(i * sliceWidthS, midYS - y);
                }
                ctx.lineTo(vWidth, midYS);
                ctx.stroke();
                break;
        }

        ctx.restore();

        // Draw Logo
        if (logoImage) {
            const lX = (logo.position.x / 100) * canvas.width;
            const lY = (logo.position.y / 100) * canvas.height;
            const lWidth = (logo.size.width / 100) * canvas.width;
            const lHeight = (logo.size.height / 100) * canvas.height;
            ctx.drawImage(logoImage, lX, lY, lWidth, lHeight);
        }

        animationFrameId.current = requestAnimationFrame(draw);
    }, [analyser, visualizer, logo, logoImage, backgroundImage, visualizerStyle, visualizerColor, backgroundColor, backgroundType]);

    useEffect(() => {
        const resizeCanvas = () => {
            if (canvasRef.current && containerRef.current) {
                const container = containerRef.current;
                const ratio = getAspectRatioValue();
                let newWidth = container.clientWidth;
                let newHeight = newWidth / ratio;
                if (newHeight > container.clientHeight) {
                    newHeight = container.clientHeight;
                    newWidth = newHeight * ratio;
                }
                canvasRef.current.width = newWidth;
                canvasRef.current.height = newHeight;
            }
        };

        resizeCanvas();
        const resizeObserver = new ResizeObserver(resizeCanvas);
        if (containerRef.current) {
            resizeObserver.observe(containerRef.current);
        }
        
        // Start drawing loop
        animationFrameId.current = requestAnimationFrame(draw);

        return () => {
             if (containerRef.current) {
                resizeObserver.unobserve(containerRef.current);
            }
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
            stop();
        };
    }, [aspectRatio, getAspectRatioValue, draw, stop]);

    return (
        <div ref={containerRef} className="w-full h-full flex items-center justify-center relative">
            <canvas ref={canvasRef} className="bg-transparent" />
            <div className="absolute top-0 left-0 w-full h-full">
                <DraggableResizable
                    bounds={{ x: 100, y: 100 }}
                    element={visualizer}
                    setElement={setVisualizer}
                >
                    <div className="w-full h-full border-2 border-dashed border-purple-500 rounded-md box-border opacity-70 flex items-center justify-center">
                        <span className="text-purple-500 font-bold bg-black bg-opacity-50 px-2 py-1 rounded">Visualizer</span>
                    </div>
                </DraggableResizable>

                {logoUrl && (
                    <DraggableResizable
                        bounds={{ x: 100, y: 100 }}
                        element={logo}
                        setElement={setLogo}
                    >
                         <div className="w-full h-full border-2 border-dashed border-pink-500 rounded-md box-border opacity-70 flex items-center justify-center">
                            <span className="text-pink-500 font-bold bg-black bg-opacity-50 px-2 py-1 rounded">Logo</span>
                        </div>
                    </DraggableResizable>
                )}
            </div>
            {audioFile && (
                 <button onClick={isPlaying ? stop : play} className="absolute bottom-4 left-4 bg-gray-900 bg-opacity-70 text-white p-2 rounded-full hover:bg-opacity-90">
                     {isPlaying ? 
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> : 
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                     }
                 </button>
            )}
        </div>
    );
};

export default PreviewWindow;