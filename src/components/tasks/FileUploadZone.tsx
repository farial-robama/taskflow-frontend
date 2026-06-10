// src/components/tasks/FileUploadZone.tsx
'use client';

import { useRef, useState, DragEvent, ChangeEvent } from 'react';
import { Upload, X, FileText, Image, File, Loader2 } from 'lucide-react';
import { useUploadAttachment, useDeleteAttachment } from '@/hooks/useFileUpload';
import { Attachment } from '@/types/task.types';
import { formatFileSize } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface FileUploadZoneProps {
  taskId: string;
  workspaceId: string;
  attachments: Attachment[];
}

export function FileUploadZone({ taskId, workspaceId, attachments }: FileUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useUploadAttachment(taskId, workspaceId);
  const deleteAtt = useDeleteAttachment(taskId, workspaceId);

  const handleFiles = (files: FileList | null) => {
    if (!files?.length) return;
    Array.from(files).forEach((file) => {
      if (file.size > 10 * 1024 * 1024) {
        alert(`${file.name} exceeds 10MB limit`);
        return;
      }
      upload.mutate(file);
    });
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const getFileIcon = (mimetype: string) => {
    if (mimetype.startsWith('image/')) return Image;
    if (mimetype === 'application/pdf') return FileText;
    return File;
  };

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          'border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all',
          isDragging
            ? 'border-indigo-400 bg-indigo-50 dark:bg-indigo-500/10'
            : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        {upload.isPending ? (
          <div className="flex flex-col items-center gap-2">
            <Loader2 size={24} className="animate-spin text-indigo-500" />
            <p className="text-sm text-slate-500">Uploading...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Upload size={24} className="text-slate-400" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Drop files here or{' '}
              <span className="text-indigo-600 dark:text-indigo-400">browse</span>
            </p>
            <p className="text-xs text-slate-400">Images, PDFs, docs — max 10MB each</p>
          </div>
        )}
      </div>

      {/* Existing attachments */}
      {attachments.length > 0 && (
        <div className="space-y-2">
          {attachments.map((att) => {
            const Icon = getFileIcon(att.mimetype);
            const isImage = att.mimetype.startsWith('image/');

            return (
              <div
                key={att.publicId}
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50 group"
              >
                {isImage ? (
                  <img
                    src={att.url}
                    alt={att.filename}
                    className="w-10 h-10 rounded-lg object-cover shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center shrink-0">
                    <Icon size={18} className="text-slate-500" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <a
                    href={att.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate hover:text-indigo-600 dark:hover:text-indigo-400 block"
                  >
                    {att.filename}
                  </a>
                  <p className="text-xs text-slate-400">{formatFileSize(att.size)}</p>
                </div>
                <button
                  onClick={() => deleteAtt.mutate(att.publicId)}
                  disabled={deleteAtt.isPending}
                  className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-50 dark:hover:bg-red-500/10 text-slate-400 hover:text-red-500 transition-all"
                >
                  {deleteAtt.isPending ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <X size={14} />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
