
import React, { useState, useCallback, ReactNode } from 'react';
import { DraggableElement } from '../types';

interface DraggableResizableProps {
    element: DraggableElement;
    setElement: (element: DraggableElement) => void;
    bounds: { x: number, y: number }; // Percentage based bounds (0-100)
    children: ReactNode;
}

const DraggableResizable: React.FC<DraggableResizableProps> = ({ element, setElement, bounds, children }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [isResizing, setIsResizing] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [resizeHandle, setResizeHandle] = useState('');

    const handleDragStart = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        setIsDragging(true);
        setDragStart({
            x: e.clientX - (element.position.x / bounds.x) * (e.currentTarget.parentElement?.clientWidth || 0),
            y: e.clientY - (element.position.y / bounds.y) * (e.currentTarget.parentElement?.clientHeight || 0),
        });
    }, [element.position, bounds]);

    const handleResizeStart = useCallback((e: React.MouseEvent<HTMLDivElement>, handle: string) => {
        e.stopPropagation();
        setIsResizing(true);
        setResizeHandle(handle);
        setDragStart({ x: e.clientX, y: e.clientY });
    }, []);

    const handleMouseMove = useCallback((e: MouseEvent) => {
        const parent = (e.target as HTMLElement).closest('.relative')?.parentElement;
        if (!parent) return;

        const parentRect = parent.getBoundingClientRect();
        
        if (isDragging) {
            let newX = ((e.clientX - dragStart.x) / parentRect.width) * 100;
            let newY = ((e.clientY - dragStart.y) / parentRect.height) * 100;

            newX = Math.max(0, Math.min(newX, bounds.x - element.size.width));
            newY = Math.max(0, Math.min(newY, bounds.y - element.size.height));

            setElement({ ...element, position: { x: newX, y: newY } });
        }

        if (isResizing) {
            const dx = ((e.clientX - dragStart.x) / parentRect.width) * 100;
            const dy = ((e.clientY - dragStart.y) / parentRect.height) * 100;
            
            let {x, y} = element.position;
            let {width, height} = element.size;

            if (resizeHandle.includes('r')) width = Math.max(5, element.size.width + dx);
            if (resizeHandle.includes('b')) height = Math.max(5, element.size.height + dy);
            if (resizeHandle.includes('l')) {
                width = Math.max(5, element.size.width - dx);
                x += dx;
            }
            if (resizeHandle.includes('t')) {
                height = Math.max(5, element.size.height - dy);
                y += dy;
            }
            
            if (x < 0) { width += x; x = 0; }
            if (y < 0) { height += y; y = 0; }
            if (x + width > bounds.x) width = bounds.x - x;
            if (y + height > bounds.y) height = bounds.y - y;
            
            setDragStart({ x: e.clientX, y: e.clientY });
            setElement({ position: { x, y }, size: { width, height } });
        }
    }, [isDragging, isResizing, dragStart, element, setElement, bounds, resizeHandle]);

    const handleMouseUp = useCallback(() => {
        setIsDragging(false);
        setIsResizing(false);
    }, []);

    React.useEffect(() => {
        if (isDragging || isResizing) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        } else {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, isResizing, handleMouseMove, handleMouseUp]);
    
    const handles = ['t', 'b', 'l', 'r', 'tl', 'tr', 'bl', 'br'];

    return (
        <div
            className="absolute cursor-move select-none"
            style={{
                left: `${element.position.x}%`,
                top: `${element.position.y}%`,
                width: `${element.size.width}%`,
                height: `${element.size.height}%`,
            }}
            onMouseDown={handleDragStart}
        >
            {children}
            {handles.map(handle => (
                 <div
                    key={handle}
                    onMouseDown={(e) => handleResizeStart(e, handle)}
                    className={`absolute w-3 h-3 bg-white rounded-full border-2 border-gray-800
                        ${handle.includes('t') ? 'top-[-6px]' : ''}
                        ${handle.includes('b') ? 'bottom-[-6px]' : ''}
                        ${handle.includes('l') ? 'left-[-6px]' : ''}
                        ${handle.includes('r') ? 'right-[-6px]' : ''}
                        ${handle.length === 1 ? (handle === 't' || handle === 'b' ? 'left-1/2 -translate-x-1/2 cursor-ns-resize' : 'top-1/2 -translate-y-1/2 cursor-ew-resize') : ''}
                        ${handle === 'tl' ? 'cursor-nwse-resize' : ''}
                        ${handle === 'tr' ? 'cursor-nesw-resize' : ''}
                        ${handle === 'bl' ? 'cursor-nesw-resize' : ''}
                        ${handle === 'br' ? 'cursor-nwse-resize' : ''}
                    `}
                />
            ))}
        </div>
    );
};

export default DraggableResizable;
