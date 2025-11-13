
import React, { useState, useRef } from 'react';

interface FileUploadProps {
    id: string;
    label: string;
    onFileSelect: (file: File | null) => void;
    accept: string;
    icon: React.ReactNode;
}

const FileUpload: React.FC<FileUploadProps> = ({ id, label, onFileSelect, accept, icon }) => {
    const [fileName, setFileName] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] || null;
        setFileName(file ? file.name : null);
        onFileSelect(file);
    };

    const handleButtonClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
            <input
                type="file"
                id={id}
                ref={fileInputRef}
                onChange={handleFileChange}
                accept={accept}
                className="hidden"
            />
            <button
                onClick={handleButtonClick}
                className="w-full flex items-center justify-center px-4 py-2 border border-dashed border-gray-600 rounded-md text-sm font-medium text-gray-400 hover:text-white hover:border-gray-500 transition-colors"
            >
                {icon}
                {fileName || `Select a file`}
            </button>
        </div>
    );
};

export default FileUpload;
