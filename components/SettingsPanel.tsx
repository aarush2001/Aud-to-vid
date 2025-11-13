import React, { useState } from 'react';
import { VisualizerStyle, AspectRatio, VideoResolution, DraggableElement, BackgroundType } from '../types';

// --- Visualizer Style Icons ---
const StylePreviewIcon: React.FC<{ style: VisualizerStyle }> = ({ style }) => {
    // A simple SVG representation for each style
    const previews: Record<VisualizerStyle, React.ReactNode> = {
        [VisualizerStyle.BARS]: <svg viewBox="0 0 24 24"><path d="M4 18h2V6H4v12zm5-4h2v-4H9v4zm5-6h2V2h-2v16zm5 2h2v-4h-2v4z" fill="currentColor"/></svg>,
        [VisualizerStyle.LINE]: <svg viewBox="0 0 24 24"><path d="M3 15h2v-4H3v4zm2-6h3V6H5v3zm3 4h3v-4H8v4zm3-2h3V8h-3v3zm3 4h3v-4h-3v4zm3-6h3V6h-3v3z" fill="currentColor"/></svg>,
        [VisualizerStyle.CIRCLE]: <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zM12 6v2m4.24 1.76l-1.41 1.41M18 12h-2m-4.24 4.24l1.41 1.41M12 18v-2m-4.24-1.76l1.41-1.41M6 12h2m4.24-4.24l-1.41-1.41" fill="currentColor"/></svg>,
        [VisualizerStyle.WAVE]: <svg viewBox="0 0 24 24"><path d="M3 12q3 4 6 0t6 0t6 0" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round"/></svg>,
        [VisualizerStyle.RADIAL_BARS]: <svg viewBox="0 0 24 24"><g transform="translate(12, 12)"><path d="M0-10 V-6 M7.07-7.07 l-2.83 2.83 M10 0 h-4 M7.07 7.07 l-2.83-2.83 M0 10 V6 M-7.07 7.07 l2.83-2.83 M-10 0 h4 M-7.07-7.07 l2.83 2.83" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></g></svg>,
        [VisualizerStyle.REFLECTED_BARS]: <svg viewBox="0 0 24 24"><path d="M4 14h2V10H4v4zm5-2h2V8H9v4zm5 3h2v-6h-2v6zm5-4h2V6h-2v8z" fill="currentColor"/></svg>,
        [VisualizerStyle.FLOWER]: <svg viewBox="0 0 24 24"><g transform="translate(12, 12) scale(0.8)"><path d="M0-10 C 5-5, 5-5, 10 0 C 5 5, 5 5, 0 10 C-5 5, -5 5, -10 0 C-5 -5, -5 -5, 0 -10 Z" stroke="currentColor" fill="none" strokeWidth="1.5"/></g></svg>,
        [VisualizerStyle.DOTS]: <svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2" fill="currentColor"/><circle cx="12" cy="6" r="1.5" fill="currentColor"/><circle cx="18" cy="6" r="2" fill="currentColor"/><circle cx="6" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="18" cy="12" r="1.5" fill="currentColor"/><circle cx="6" cy="18" r="2" fill="currentColor"/><circle cx="12" cy="18" r="1.5" fill="currentColor"/><circle cx="18" cy="18" r="2" fill="currentColor"/></svg>,
        [VisualizerStyle.SPIRAL]: <svg viewBox="0 0 24 24"><path d="M12,12 m-1,0 a1,1 0 1,0 2,0 a1,1 0 1,0 -2,0 M12,12 m-2,0 a2,2 0 1,0 4,0 a2,2 0 1,0 -4,0 M12,12 m-4,0 a4,4 0 1,0 8,0 a4,4 0 1,0 -8,0 M12,12 m-6,0 a6,6 0 1,0 12,0 a6,6 0 1,0 -12,0" stroke="currentColor" fill="none" strokeWidth="1.5"/></svg>,
        [VisualizerStyle.SYMMETRIC_WAVE]: <svg viewBox="0 0 24 24"><path d="M3 10 q3 4 6 0 t6 0 t6 0 M3 14 q3-4 6 0 t6 0 t6 0" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round"/></svg>,
    };
    return <div className="w-8 h-8 text-white">{previews[style]}</div>
}

// --- Visualizer Style Selector ---
const VisualizerStyleSelector: React.FC<{
    selectedStyle: VisualizerStyle;
    onSelectStyle: (style: VisualizerStyle) => void;
}> = ({ selectedStyle, onSelectStyle }) => {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Visualizer Style</label>
            <div className="grid grid-cols-5 gap-2">
                {Object.values(VisualizerStyle).map(style => (
                    <button
                        key={style}
                        onClick={() => onSelectStyle(style)}
                        className={`p-2 rounded-lg flex flex-col items-center justify-center transition-colors aspect-square ${selectedStyle === style ? 'bg-purple-600 ring-2 ring-purple-300' : 'bg-gray-700 hover:bg-gray-600'}`}
                        title={style.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                    >
                        <StylePreviewIcon style={style} />
                        <span className="text-xs mt-1 truncate capitalize">{style.replace('_', ' ')}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

// --- Transform Controls ---
const TransformControls: React.FC<{
    element: DraggableElement;
    setElement: (element: DraggableElement) => void;
}> = ({ element, setElement }) => {
    const handleValueChange = (field: 'position' | 'size', axis: 'x' | 'y' | 'width' | 'height', value: number) => {
        const numericValue = Math.max(0, value || 0);
        let key: 'x' | 'y' | 'width' | 'height' = axis as any;
        
        if (field === 'position') {
            if (key === 'x') setElement({ ...element, position: { ...element.position, x: Math.min(100 - element.size.width, numericValue) } });
            if (key === 'y') setElement({ ...element, position: { ...element.position, y: Math.min(100 - element.size.height, numericValue) } });
        } else { // size
            if (key === 'width') setElement({ ...element, size: { ...element.size, width: Math.min(100 - element.position.x, numericValue) } });
            if (key === 'height') setElement({ ...element, size: { ...element.size, height: Math.min(100 - element.position.y, numericValue) } });
        }
    };

    const ControlSlider: React.FC<{ label: string; value: number; onChange: (v: number) => void }> = ({ label, value, onChange }) => (
        <div className="grid grid-cols-3 gap-2 items-center">
            <label className="text-xs col-span-1">{label}</label>
            <input type="range" min="0" max="100" value={value} onChange={e => onChange(parseFloat(e.target.value))} className="w-full col-span-1 h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer" />
            <input type="number" min="0" max="100" value={Math.round(value)} onChange={e => onChange(parseFloat(e.target.value))} className="w-14 text-center bg-gray-900 border border-gray-600 rounded-md text-sm p-1"/>
        </div>
    );

    return (
        <div className="space-y-2">
            <ControlSlider label="Pos X" value={element.position.x} onChange={v => handleValueChange('position', 'x', v)} />
            <ControlSlider label="Pos Y" value={element.position.y} onChange={v => handleValueChange('position', 'y', v)} />
            <ControlSlider label="Width" value={element.size.width} onChange={v => handleValueChange('size', 'width', v)} />
            <ControlSlider label="Height" value={element.size.height} onChange={v => handleValueChange('size', 'height', v)} />
        </div>
    );
}


// --- Main Settings Panel ---
interface SettingsPanelProps {
    visualizerStyle: VisualizerStyle;
    setVisualizerStyle: (style: VisualizerStyle) => void;
    aspectRatio: AspectRatio;
    setAspectRatio: (ratio: AspectRatio) => void;
    videoResolution: VideoResolution;
    setVideoResolution: (resolution: VideoResolution) => void;
    visualizerColor: string;
    setVisualizerColor: (color: string) => void;
    backgroundColor: string;
    setBackgroundColor: (color: string) => void;
    backgroundType: BackgroundType;
    setBackgroundType: (type: BackgroundType) => void;
    visualizer: DraggableElement;
    setVisualizer: (element: DraggableElement) => void;
    logo: DraggableElement;
    setLogo: (element: DraggableElement) => void;
    isLogoUploaded: boolean;
}

const SettingsPanel: React.FC<SettingsPanelProps> = (props) => {
    const {
        visualizerStyle, setVisualizerStyle, aspectRatio, setAspectRatio,
        videoResolution, setVideoResolution, visualizerColor, setVisualizerColor,
        backgroundColor, setBackgroundColor, backgroundType, setBackgroundType,
        visualizer, setVisualizer, logo, setLogo, isLogoUploaded
    } = props;
    
    const [activeTab, setActiveTab] = useState<'visualizer' | 'logo'>('visualizer');

    return (
        <div className="bg-gray-800 p-4 rounded-lg shadow-lg space-y-6">
            <h2 className="text-xl font-semibold border-b border-gray-700 pb-2">2. Customize</h2>
            
            {/* General Settings */}
            <div className="space-y-4">
                 <div>
                    <label htmlFor="aspect-ratio" className="block text-sm font-medium text-gray-300">Aspect Ratio</label>
                    <select id="aspect-ratio" value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as AspectRatio)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-gray-700 border-gray-600 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm rounded-md">
                        {Object.values(AspectRatio).map(ratio => <option key={ratio} value={ratio}>{ratio}</option>)}
                    </select>
                </div>
                 <div>
                    <label htmlFor="video-resolution" className="block text-sm font-medium text-gray-300">Video Resolution</label>
                    <select id="video-resolution" value={videoResolution} onChange={(e) => setVideoResolution(e.target.value as VideoResolution)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base bg-gray-700 border-gray-600 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm rounded-md">
                        {Object.entries(VideoResolution).map(([name, value]) => <option key={value} value={value}>{name}</option>)}
                    </select>
                    { videoResolution === VideoResolution['4K'] && <p className="text-xs text-yellow-400 mt-1">Warning: 4K rendering is extremely resource-intensive.</p>}
                </div>
            </div>

            {/* Background Settings */}
            <div className="space-y-3">
                 <label className="block text-sm font-medium text-gray-300">Background</label>
                 <div className="flex gap-2">
                     <button onClick={() => setBackgroundType('color')} className={`flex-1 py-2 text-sm rounded-md ${backgroundType === 'color' ? 'bg-purple-600' : 'bg-gray-700 hover:bg-gray-600'}`}>Color</button>
                     <button onClick={() => setBackgroundType('image')} className={`flex-1 py-2 text-sm rounded-md ${backgroundType === 'image' ? 'bg-purple-600' : 'bg-gray-700 hover:bg-gray-600'}`}>Image</button>
                 </div>
                 {backgroundType === 'color' && (
                     <div className="flex items-center">
                         <input type="color" value={backgroundColor} onChange={(e) => setBackgroundColor(e.target.value)} className="p-0 h-8 w-10 block bg-gray-700 border-gray-600 cursor-pointer rounded-md"/>
                         <input type="text" value={backgroundColor} onChange={(e) => setBackgroundColor(e.target.value)} className="ml-2 block w-full px-2 py-1 text-sm bg-gray-900 border-gray-600 rounded-md"/>
                     </div>
                 )}
                 {backgroundType === 'image' && <p className="text-xs text-gray-400">Upload a background image in the section above.</p>}
            </div>

            {/* Visualizer Settings */}
             <div className="space-y-4">
                 <VisualizerStyleSelector selectedStyle={visualizerStyle} onSelectStyle={setVisualizerStyle} />
                 <div>
                     <label htmlFor="visualizer-color" className="block text-sm font-medium text-gray-300">Visualizer Color</label>
                     <div className="flex items-center mt-1">
                         <input type="color" id="visualizer-color" value={visualizerColor} onChange={(e) => setVisualizerColor(e.target.value)} className="p-0 h-8 w-10 block bg-gray-700 border-gray-600 cursor-pointer rounded-md"/>
                         <input type="text" value={visualizerColor} onChange={(e) => setVisualizerColor(e.target.value)} className="ml-2 block w-full px-2 py-1 text-sm bg-gray-900 border-gray-600 rounded-md"/>
                    </div>
                </div>
            </div>
            
             {/* Transform Settings */}
            <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-300">Element Position & Size</label>
                <div className="flex gap-2">
                    <button onClick={() => setActiveTab('visualizer')} className={`flex-1 py-2 text-sm rounded-md ${activeTab === 'visualizer' ? 'bg-purple-600' : 'bg-gray-700 hover:bg-gray-600'}`}>Visualizer</button>
                    <button onClick={() => setActiveTab('logo')} disabled={!isLogoUploaded} className={`flex-1 py-2 text-sm rounded-md ${activeTab === 'logo' ? 'bg-purple-600' : 'bg-gray-700 hover:bg-gray-600'} disabled:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed`}>Logo</button>
                </div>
                {activeTab === 'visualizer' && <TransformControls element={visualizer} setElement={setVisualizer} />}
                {activeTab === 'logo' && isLogoUploaded && <TransformControls element={logo} setElement={setLogo} />}
            </div>

        </div>
    );
};

export default SettingsPanel;
