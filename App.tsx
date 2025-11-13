import React, { useState, useCallback } from 'react';
import { VisualizerStyle, AspectRatio, DraggableElement, VideoResolution, BackgroundType } from './types';
import SettingsPanel from './components/SettingsPanel';
import PreviewWindow from './components/PreviewWindow';
import FileUpload from './components/FileUpload';
import { UploadIcon, LogoIcon } from './components/icons/UploadIcon';
import { generateVideo } from './services/videoRenderer';

const App: React.FC = () => {
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [backgroundImageFile, setBackgroundImageFile] = useState<File | null>(null);

    const [visualizerStyle, setVisualizerStyle] = useState<VisualizerStyle>(VisualizerStyle.BARS);
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio['16:9']);
    const [videoResolution, setVideoResolution] = useState<VideoResolution>(VideoResolution['1080p']);
    const [visualizerColor, setVisualizerColor] = useState<string>('#A855F7'); // Vibrant purple default
    const [backgroundColor, setBackgroundColor] = useState<string>('#000000');
    const [backgroundType, setBackgroundType] = useState<BackgroundType>('color');
    
    const [visualizer, setVisualizer] = useState<DraggableElement>({
        position: { x: 25, y: 40 },
        size: { width: 50, height: 25 },
    });

    const [logo, setLogo] = useState<DraggableElement>({
        position: { x: 5, y: 5 },
        size: { width: 15, height: 15 },
    });

    const [isRendering, setIsRendering] = useState<boolean>(false);
    const [renderProgress, setRenderProgress] = useState<number>(0);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);

    const handleGenerateVideo = useCallback(async () => {
        if (!audioFile) {
            alert('Please upload an audio file first.');
            return;
        }

        setIsRendering(true);
        setRenderProgress(0);
        setVideoUrl(null);
        
        try {
            const url = await generateVideo({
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
                onProgress: setRenderProgress,
            });
            setVideoUrl(url);
        } catch (error) {
            console.error('Failed to generate video:', error);
            alert(`Video generation failed. This feature is experimental and may not work on all browsers or for very long audio files. Error: ${error instanceof Error ? error.message : String(error)}`);
        } finally {
            setIsRendering(false);
        }
    }, [audioFile, logoFile, backgroundImageFile, aspectRatio, videoResolution, visualizer, logo, visualizerStyle, visualizerColor, backgroundColor, backgroundType]);

    return (
        <div className="min-h-screen bg-gray-900 text-white font-sans flex flex-col items-center p-4">
            <header className="w-full max-w-7xl text-center mb-6">
                <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
                    Audio Visualizer Video Generator
                </h1>
                <p className="text-gray-400 mt-2">
                    Turn your audio into captivating videos with customizable visualizations.
                </p>
            </header>
            
            <main className="w-full max-w-7xl flex flex-col lg:flex-row gap-6 flex-grow">
                <div className="lg:w-[400px] xl:w-[450px] lg:flex-shrink-0 space-y-6">
                    <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
                        <h2 className="text-xl font-semibold mb-3 border-b border-gray-700 pb-2">1. Upload Files</h2>
                         <div className="space-y-4">
                            <FileUpload
                                id="audio-upload"
                                label="Audio File"
                                onFileSelect={setAudioFile}
                                accept="audio/*"
                                icon={<UploadIcon />}
                            />
                            <FileUpload
                                id="logo-upload"
                                label="Logo Image (Optional)"
                                onFileSelect={setLogoFile}
                                accept="image/*"
                                icon={<LogoIcon />}
                            />
                             <FileUpload
                                id="background-upload"
                                label="Background Image (Optional)"
                                onFileSelect={setBackgroundImageFile}
                                accept="image/*"
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                            />
                        </div>
                    </div>
                     <SettingsPanel
                        visualizerStyle={visualizerStyle}
                        setVisualizerStyle={setVisualizerStyle}
                        aspectRatio={aspectRatio}
                        setAspectRatio={setAspectRatio}
                        videoResolution={videoResolution}
                        setVideoResolution={setVideoResolution}
                        visualizerColor={visualizerColor}
                        setVisualizerColor={setVisualizerColor}
                        backgroundColor={backgroundColor}
                        setBackgroundColor={setBackgroundColor}
                        backgroundType={backgroundType}
                        setBackgroundType={setBackgroundType}
                        visualizer={visualizer}
                        setVisualizer={setVisualizer}
                        logo={logo}
                        setLogo={setLogo}
                        isLogoUploaded={!!logoFile}
                    />
                </div>
                
                <div className="flex-grow lg:w-2/3 xl:w-3/4 bg-gray-800 rounded-lg shadow-lg p-4 flex flex-col min-h-[400px] lg:min-h-0">
                    <h2 className="text-xl font-semibold mb-3 border-b border-gray-700 pb-2">2. Customize Layout</h2>
                    <div className="flex-grow bg-black rounded-md relative overflow-hidden">
                       <PreviewWindow
                            audioFile={audioFile}
                            logoUrl={logoFile ? URL.createObjectURL(logoFile) : null}
                            backgroundUrl={backgroundImageFile ? URL.createObjectURL(backgroundImageFile) : null}
                            visualizer={visualizer}
                            setVisualizer={setVisualizer}
                            logo={logo}
                            setLogo={setLogo}
                            aspectRatio={aspectRatio}
                            visualizerStyle={visualizerStyle}
                            visualizerColor={visualizerColor}
                            backgroundColor={backgroundColor}
                            backgroundType={backgroundType}
                        />
                    </div>
                </div>
            </main>

            <footer className="w-full max-w-7xl mt-6 flex flex-col items-center">
                 <div className="bg-gray-800 p-4 rounded-lg shadow-lg w-full">
                    <h2 className="text-xl font-semibold mb-3 border-b border-gray-700 pb-2">3. Generate Video</h2>
                    {isRendering ? (
                        <div className="w-full text-center">
                            <p className="text-lg mb-2">Generating Video... Please wait.</p>
                             <div className="w-full bg-gray-700 rounded-full h-4">
                                <div
                                    className="bg-purple-600 h-4 rounded-full transition-all duration-300"
                                    style={{ width: `${renderProgress}%` }}
                                ></div>
                            </div>
                            <p className="mt-2 text-sm text-gray-400">{renderProgress.toFixed(0)}% complete</p>
                             <p className="text-xs text-gray-500 mt-3">
                               Note: Generation happens in your browser and may take time equivalent to the audio's length. Performance depends on your computer's power.
                            </p>
                        </div>
                    ) : videoUrl ? (
                        <div className="text-center space-y-4">
                             <p className="text-lg text-green-400">Video generated successfully!</p>
                            <video src={videoUrl} controls className="max-w-md mx-auto rounded-lg"></video>
                            <div className="flex justify-center gap-4">
                                <a
                                    href={videoUrl}
                                    download={`audio-visualizer-${Date.now()}.webm`}
                                    className="inline-block bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition-colors"
                                >
                                    Download Video
                                </a>
                                <button
                                    onClick={() => setVideoUrl(null)}
                                    className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors"
                                >
                                    Create New Version
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center">
                            <button
                                onClick={handleGenerateVideo}
                                disabled={!audioFile || isRendering}
                                className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors shadow-lg"
                            >
                                Generate Video
                            </button>
                             <p className="text-xs text-gray-500 mt-3">
                               Tip: 4K rendering is very demanding. Consider using 1080p for faster results.
                            </p>
                        </div>
                    )}
                </div>
            </footer>
        </div>
    );
};

export default App;