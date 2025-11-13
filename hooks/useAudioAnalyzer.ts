
import { useState, useEffect, useRef, useCallback } from 'react';

const useAudioAnalyzer = (audioFile: File | null) => {
    const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    
    const audioContextRef = useRef<AudioContext | null>(null);
    const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
    const audioBufferRef = useRef<AudioBuffer | null>(null);

    useEffect(() => {
        if (!audioFile) {
            // Cleanup on file removal
            if (audioContextRef.current) {
                audioContextRef.current.close();
                audioContextRef.current = null;
            }
            setAnalyser(null);
            audioBufferRef.current = null;
            setIsPlaying(false);
            return;
        }

        const setupAudio = async () => {
            try {
                if(audioContextRef.current) {
                    await audioContextRef.current.close();
                }

                const context = new AudioContext();
                audioContextRef.current = context;
                
                const arrayBuffer = await audioFile.arrayBuffer();
                const buffer = await context.decodeAudioData(arrayBuffer);
                audioBufferRef.current = buffer;

                const newAnalyser = context.createAnalyser();
                newAnalyser.fftSize = 256;
                setAnalyser(newAnalyser);
            } catch (error) {
                console.error("Error setting up audio:", error);
                alert("Failed to process audio file. It might be corrupted or in an unsupported format.");
            }
        };

        setupAudio();

        return () => {
            if (audioContextRef.current) {
                audioContextRef.current.close();
            }
        };
    }, [audioFile]);

    const play = useCallback(() => {
        if (isPlaying || !audioBufferRef.current || !audioContextRef.current || !analyser) return;

        if (audioContextRef.current.state === 'suspended') {
            audioContextRef.current.resume();
        }

        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBufferRef.current;
        source.connect(analyser);
        analyser.connect(audioContextRef.current.destination);
        source.start();

        source.onended = () => {
            setIsPlaying(false);
            source.disconnect();
        };

        sourceNodeRef.current = source;
        setIsPlaying(true);
    }, [isPlaying, analyser]);

    const stop = useCallback(() => {
        if (!isPlaying || !sourceNodeRef.current) return;
        sourceNodeRef.current.stop();
        setIsPlaying(false);
    }, [isPlaying]);

    return { analyser, play, stop, isPlaying };
};

export default useAudioAnalyzer;
