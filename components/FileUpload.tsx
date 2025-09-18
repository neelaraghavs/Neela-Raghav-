
import React, { useRef, useState } from 'react';
import { UploadIcon, LoaderIcon } from './Icons';

interface FileUploadProps {
  onFileUpload: (files: FileList) => void;
  isLoading: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      onFileUpload(e.target.files);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileUpload(e.dataTransfer.files);
    }
  };


  return (
    <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-slate-900/50 rounded-2xl shadow-xl border border-slate-700">
      <div 
        className={`w-full max-w-lg p-10 border-2 border-dashed rounded-xl transition-colors duration-300 ${dragActive ? 'border-cyan-400 bg-slate-700/50' : 'border-slate-600 hover:border-cyan-500'}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          multiple
          onChange={handleFileChange}
          className="hidden"
          disabled={isLoading}
        />
        {isLoading ? (
          <div className="flex flex-col items-center justify-center space-y-4">
            <LoaderIcon />
            <p className="text-lg font-semibold text-cyan-400">Processing Documents...</p>
            <p className="text-slate-400">This may take a moment for large files.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-4 cursor-pointer">
            <UploadIcon />
            <p className="text-xl font-semibold text-white">
              <span className="text-cyan-400">Click to upload</span> or drag and drop
            </p>
            <p className="text-slate-400">Select one or more PDF files</p>
          </div>
        )}
      </div>
    </div>
  );
};
