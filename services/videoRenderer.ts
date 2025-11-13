import { AspectRatio, DraggableElement, VisualizerStyle, VideoResolution, BackgroundType } from '../types';

interface GenerateVideoParams {
    audioFile: File;
    logoFile: File | null;
    backgroundImageFile: File | null;
    aspectRatio: AspectRatio;
    videoResolution: VideoResolution;
    visualizer: DraggableElement;
    logo: DraggableElement;
    visualizerStyle: VisualizerStyle;
    visualizerColor: string;
    backgroundColor: string;
    backgroundType: BackgroundType;
    onProgress: (progress: number) => void;
}

export const generateVideo = ({
    audioFile,
    logoFile,
    backgroundImageFile,
    aspectRatio,
    videoResolution,
    visualizer,
    logo,
    visualizerStyle,
    visualizerColor,
    backgroundColor,
    backgroundType,
    onProgress,
}: GenerateVideoParams): Promise<string> => {
    return new Promise(async (resolve, reject) => {
        try {
            const [width, height] = videoResolution.split('x').map(Number);

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                return reject(new Error('Could not create canvas context.'));
            }

            const audioContext = new AudioContext();
            const audioBuffer = await audioContext.decodeAudioData(await audioFile.arrayBuffer());
            
            const sourceNode = audioContext.createBufferSource();
            sourceNode.buffer = audioBuffer;
            
            const analyser = audioContext.createAnalyser();
            analyser.fftSize = 256;
            
            const destination = audioContext.createMediaStreamDestination();
            sourceNode.connect(analyser);
            sourceNode.connect(destination);

            const videoStream = canvas.captureStream(30); 
            const audioStream = destination.stream;
            const combinedStream = new MediaStream([
                videoStream.getVideoTracks()[0],
                audioStream.getAudioTracks()[0],
            ]);

            const recorder = new MediaRecorder(combinedStream, { mimeType: 'video/webm; codecs=vp9' });
            const chunks: Blob[] = [];

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunks.push(e.data);
            };

            recorder.onstop = () => {
                const blob = new Blob(chunks, { type: 'video/webm' });
                const url = URL.createObjectURL(blob);
                resolve(url);
                audioContext.close(); 
            };

            recorder.onerror = (e) => {
                reject(e);
                audioContext.close();
            };
            
            const loadImage = (file: File | null): Promise<HTMLImageElement | null> => {
                return new Promise((res) => {
                    if (!file) return res(null);
                    const img = new Image();
                    img.src = URL.createObjectURL(file);
                    img.onload = () => res(img);
                    img.onerror = () => res(null);
                });
            };
            const logoImage = await loadImage(logoFile);
            const backgroundImage = await loadImage(backgroundImageFile);

            const duration = audioBuffer.duration;

            sourceNode.onended = () => {
                if (recorder.state === 'recording') {
                    onProgress(100);
                    recorder.stop();
                }
            };
            
            const renderFrame = () => {
                if (recorder.state !== 'recording') {
                    return;
                }
                
                // --- Drawing Logic ---
                ctx.clearRect(0, 0, width, height);
                if (backgroundType === 'image' && backgroundImage) {
                    ctx.drawImage(backgroundImage, 0, 0, width, height);
                } else {
                    ctx.fillStyle = backgroundColor;
                    ctx.fillRect(0, 0, width, height);
                }

                const bufferLength = analyser.frequencyBinCount;
                const dataArray = new Uint8Array(bufferLength);
                
                const vX = (visualizer.position.x / 100) * width;
                const vY = (visualizer.position.y / 100) * height;
                const vWidth = (visualizer.size.width / 100) * width;
                const vHeight = (visualizer.size.height / 100) * height;

                ctx.save();
                ctx.translate(vX, vY);
                ctx.fillStyle = visualizerColor;
                ctx.strokeStyle = visualizerColor;
                
                switch (visualizerStyle) {
                    case VisualizerStyle.BARS:
                        analyser.getByteFrequencyData(dataArray);
                        const barWidth = vWidth / bufferLength;
                        for (let i = 0; i < bufferLength; i++) {
                            const barHeight = (dataArray[i] / 255) * vHeight;
                            ctx.fillRect(i * barWidth, vHeight - barHeight, barWidth - 1, barHeight);
                        }
                        break;
                    case VisualizerStyle.LINE:
                        analyser.getByteTimeDomainData(dataArray);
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
                         analyser.getByteFrequencyData(dataArray);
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
                        analyser.getByteTimeDomainData(dataArray);
                        ctx.lineWidth = 3;
                        ctx.beginPath();
                        const waveSliceWidth = vWidth / bufferLength;
                        for (let i = 0; i < bufferLength; i++) {
                            const v = dataArray[i] / 128.0;
                            const y = v * vHeight / 2;
                            if (i === 0) ctx.moveTo(0, y);
                            else ctx.lineTo(i * waveSliceWidth, y);
                        }
                        ctx.stroke();
                        break;
                     case VisualizerStyle.RADIAL_BARS:
                        analyser.getByteFrequencyData(dataArray);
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
                        analyser.getByteFrequencyData(dataArray);
                        const barWidthR = vWidth / bufferLength;
                        const midY = vHeight / 2;
                        for (let i = 0; i < bufferLength; i++) {
                            const barHeight = (dataArray[i] / 255) * (vHeight / 2);
                            ctx.fillRect(i * barWidthR, midY - barHeight, barWidthR - 1, barHeight);
                            ctx.fillRect(i * barWidthR, midY, barWidthR - 1, barHeight);
                        }
                        break;
                    case VisualizerStyle.FLOWER:
                         analyser.getByteFrequencyData(dataArray);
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
                        analyser.getByteFrequencyData(dataArray);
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
                        analyser.getByteFrequencyData(dataArray);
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
                        analyser.getByteTimeDomainData(dataArray);
                        const midYS = vHeight / 2;
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        const sliceWidthS = vWidth / bufferLength;
                        for(let i = 0; i < bufferLength; i++) {
                            const v = dataArray[i] / 128.0;
                            const y = (v - 1) * (vHeight/4);
                            if(i === 0) ctx.moveTo(0, midYS + y); else ctx.lineTo(i * sliceWidthS, midYS + y);
                        }
                        ctx.lineTo(vWidth, midYS);
                        ctx.moveTo(0, midYS);
                         for(let i = 0; i < bufferLength; i++) {
                            const v = dataArray[i] / 128.0;
                            const y = (v - 1) * (vHeight/4);
                            if(i === 0) ctx.moveTo(0, midYS - y); else ctx.lineTo(i * sliceWidthS, midYS - y);
                        }
                        ctx.lineTo(vWidth, midYS);
                        ctx.stroke();
                        break;
                }
                ctx.restore();

                if (logoImage) {
                     const lX = (logo.position.x / 100) * width;
                     const lY = (logo.position.y / 100) * height;
                     const lWidth = (logo.size.width / 100) * width;
                     const lHeight = (logo.size.height / 100) * height;
                     ctx.drawImage(logoImage, lX, lY, lWidth, lHeight);
                }

                onProgress(Math.min(100, (audioContext.currentTime / duration) * 100));
                requestAnimationFrame(renderFrame);
            };

            sourceNode.start(0);
            recorder.start();
            requestAnimationFrame(renderFrame);

        } catch (error) {
            reject(error);
        }
    });
};
