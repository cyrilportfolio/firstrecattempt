
'use client';

import { useState, useCallback } from 'react';
import { Upload, FileText, X, CheckCircle } from 'lucide-react';
import { GlassmorphismCard } from './glassmorphism-card';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  onFileUploaded: (file: File, content: string) => void;
  acceptedTypes: string[];
  maxSize: number;
  label: string;
  className?: string;
}

export function FileUpload({
  onFileUploaded,
  acceptedTypes,
  maxSize,
  label,
  className
}: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const validateFile = (file: File): string | null => {
    if (file.size > maxSize) {
      return `File size must be less than ${Math.round(maxSize / 1024 / 1024)}MB`;
    }

    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!acceptedTypes.includes(fileExtension)) {
      return `Only ${acceptedTypes.join(', ')} files are allowed`;
    }

    return null;
  };

  const processFile = async (file: File) => {
    setError(null);
    setIsUploading(true);

    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      setIsUploading(false);
      return;
    }

    try {
      const content = await file.text();
      setUploadedFile(file);
      onFileUploaded(file, content);
    } catch (err) {
      setError('Failed to read file content');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      processFile(files[0]);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    setError(null);
  };

  return (
    <GlassmorphismCard className={cn('relative', className)}>
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-2">{label}</h3>
        
        {!uploadedFile ? (
          <div
            className={cn(
              'border-2 border-dashed rounded-lg p-8 transition-all duration-200',
              isDragOver 
                ? 'border-blue-400 bg-blue-50/10' 
                : 'border-white/30 hover:border-white/50',
              error && 'border-red-400'
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-sm text-gray-600 mb-2">
              Drag and drop your file here, or click to select
            </p>
            <p className="text-xs text-gray-500 mb-4">
              Accepted formats: {acceptedTypes.join(', ')} (max {Math.round(maxSize / 1024 / 1024)}MB)
            </p>
            
            <input
              type="file"
              accept={acceptedTypes.join(',')}
              onChange={handleFileSelect}
              className="hidden"
              id={`file-upload-${label.replace(/\s+/g, '-').toLowerCase()}`}
              disabled={isUploading}
            />
            <label
              htmlFor={`file-upload-${label.replace(/\s+/g, '-').toLowerCase()}`}
              className="glass-button px-6 py-2 rounded-lg cursor-pointer inline-block"
            >
              {isUploading ? 'Uploading...' : 'Select File'}
            </label>
          </div>
        ) : (
          <div className="glass-card p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <div className="text-left">
                  <p className="font-medium text-sm">{uploadedFile.name}</p>
                  <p className="text-xs text-gray-500">
                    {(uploadedFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <button
                onClick={removeFile}
                className="p-1 hover:bg-red-100 rounded-full transition-colors"
              >
                <X className="h-4 w-4 text-red-500" />
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-3 text-sm text-red-600 bg-red-50/10 p-2 rounded">
            {error}
          </div>
        )}
      </div>
    </GlassmorphismCard>
  );
}
