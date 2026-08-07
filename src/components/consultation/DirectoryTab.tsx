'use client';

import { useState, useEffect } from 'react';
import Card from '@/components/ui/Card';
import {
    FolderOpen,
    Upload,
    FileText,
    Image,
    File,
    Trash2,
    Download,
    Eye,
    Plus,
    X,
    Clock,
    Search,
} from 'lucide-react';

interface DirectoryFile {
    id: string;
    name: string;
    description: string;
    type: 'pdf' | 'image' | 'document' | 'other';
    size: string;
    uploadedAt: string;
    url?: string;
}

interface DirectoryTabProps {
    clientName: string;
}

const getFileIcon = (type: DirectoryFile['type']) => {
    switch (type) {
        case 'pdf': return FileText;
        case 'image': return Image;
        case 'document': return FileText;
        default: return File;
    }
};

const getFileTypeColor = (type: DirectoryFile['type']) => {
    switch (type) {
        case 'pdf': return 'bg-red-50 text-red-600 border-red-200';
        case 'image': return 'bg-blue-50 text-blue-600 border-blue-200';
        case 'document': return 'bg-emerald-50 text-emerald-600 border-emerald-200';
        default: return 'bg-surface-50 text-surface-600 border-surface-200';
    }
};

const getFileType = (filename: string): DirectoryFile['type'] => {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return 'pdf';
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext || '')) return 'image';
    if (['doc', 'docx', 'txt', 'csv', 'xlsx', 'xls'].includes(ext || '')) return 'document';
    return 'other';
};

const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function DirectoryTab({ clientName }: DirectoryTabProps) {
    const [files, setFiles] = useState<DirectoryFile[]>([]);
    const [showUpload, setShowUpload] = useState(false);
    const [uploadName, setUploadName] = useState('');
    const [uploadDescription, setUploadDescription] = useState('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [dragActive, setDragActive] = useState(false);

    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [previewName, setPreviewName] = useState('');

    // Load generated report from sessionStorage on client only (avoids hydration mismatch)
    useEffect(() => {
        try {
            const blobUrl = sessionStorage.getItem('lastReportBlobUrl');
            const name = sessionStorage.getItem('lastReportName');
            const date = sessionStorage.getItem('lastReportDate');
            if (blobUrl && name) {
                queueMicrotask(() => setFiles([{
                    id: 'last-report',
                    name,
                    description: 'Generated financial consultation report',
                    type: 'pdf' as const,
                    size: '—',
                    uploadedAt: date ? new Date(date).toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' }) : new Date().toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' }),
                    url: blobUrl,
                }]));
            }
        } catch {}
    }, []);

    const filteredFiles = files.filter(
        (f) =>
            f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            f.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            if (!uploadName) setUploadName(file.name);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragActive(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
            setSelectedFile(file);
            if (!uploadName) setUploadName(file.name);
            setShowUpload(true);
        }
    };

    const handleUpload = () => {
        if (!selectedFile || !uploadName) return;

        const blobUrl = URL.createObjectURL(selectedFile);
        const newFile: DirectoryFile = {
            id: `file-${Date.now()}`,
            name: uploadName,
            description: uploadDescription || 'No description provided',
            type: getFileType(selectedFile.name),
            size: formatFileSize(selectedFile.size),
            uploadedAt: new Date().toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' }),
            url: blobUrl,
        };

        setFiles((prev) => [newFile, ...prev]);
        setShowUpload(false);
        setUploadName('');
        setUploadDescription('');
        setSelectedFile(null);
    };

    const handleDelete = (id: string) => {
        setFiles((prev) => prev.filter((f) => f.id !== id));
    };

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center">
                        <FolderOpen className="w-5 h-5 text-sky-600" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-surface-900">Client Directory</h2>
                        <p className="text-sm text-surface-400">Files, documents & generated reports</p>
                    </div>
                </div>
                <button
                    onClick={() => setShowUpload(true)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm transition-all duration-200 shadow-sm"
                >
                    <Plus className="w-4 h-4" />
                    Upload File
                </button>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
                <input
                    type="text"
                    placeholder="Search files..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {/* Upload Modal */}
            {showUpload && (
                <Card className="border-2 border-dashed border-primary-300 bg-primary-50/30">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-bold text-surface-900">Upload New File</h3>
                        <button onClick={() => { setShowUpload(false); setSelectedFile(null); setUploadName(''); setUploadDescription(''); }}>
                            <X className="w-4 h-4 text-surface-400 hover:text-surface-600 transition-colors" />
                        </button>
                    </div>

                    {/* Drop Zone */}
                    <div
                        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                        onDragLeave={() => setDragActive(false)}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-xl p-6 text-center mb-4 transition-all ${
                            dragActive ? 'border-primary-400 bg-primary-50' : 'border-surface-300 bg-white'
                        }`}
                    >
                        <Upload className="w-8 h-8 mx-auto mb-2 text-surface-400" />
                        <p className="text-sm text-surface-500 mb-2">Drag and drop a file here, or</p>
                        <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold cursor-pointer transition-all">
                            <Upload className="w-3.5 h-3.5" />
                            Browse Files
                            <input type="file" className="hidden" onChange={handleFileSelect} />
                        </label>
                        {selectedFile && (
                            <p className="mt-3 text-xs text-primary-600 font-medium">
                                Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
                            </p>
                        )}
                    </div>

                    {/* File Details */}
                    <div className="space-y-3">
                        <div>
                            <label className="block text-xs font-semibold text-surface-500 mb-1.5">File Name</label>
                            <input
                                type="text"
                                value={uploadName}
                                onChange={(e) => setUploadName(e.target.value)}
                                placeholder="Enter file name..."
                                className="w-full px-3 py-2.5 rounded-xl border border-surface-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-surface-500 mb-1.5">Description</label>
                            <textarea
                                value={uploadDescription}
                                onChange={(e) => setUploadDescription(e.target.value)}
                                placeholder="Add a brief description..."
                                className="w-full px-3 py-2.5 rounded-xl border border-surface-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-400 transition-all min-h-[80px] resize-y"
                            />
                        </div>
                        <button
                            onClick={handleUpload}
                            disabled={!selectedFile || !uploadName}
                            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-semibold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <Upload className="w-4 h-4" />
                            Upload File
                        </button>
                    </div>
                </Card>
            )}

            {/* File List */}
            <div className="space-y-4">
                {filteredFiles.map((file) => {
                    const Icon = getFileIcon(file.type);
                    const typeColor = getFileTypeColor(file.type);
                    return (
                        <Card key={file.id} className="!p-0 overflow-hidden">
                            <div className="flex items-center gap-4 p-5">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 border ${typeColor}`}>
                                    <Icon className="w-5 h-5" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-sm font-bold text-surface-900 truncate">{file.name}</h4>
                                    <p className="text-xs text-surface-400 mt-0.5 truncate">{file.description}</p>
                                    <div className="flex items-center gap-3 mt-1.5">
                                        <span className="text-[10px] text-surface-400 flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {file.uploadedAt}
                                        </span>
                                        <span className="text-[10px] text-surface-400">{file.size}</span>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${typeColor}`}>
                                            {file.type.toUpperCase()}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={() => {
                                            if (file.url) {
                                                setPreviewUrl(file.url);
                                                setPreviewName(file.name);
                                            }
                                        }}
                                        className="p-2 rounded-lg hover:bg-surface-100 text-surface-400 hover:text-surface-600 transition-all cursor-pointer"
                                        title="Preview"
                                    >
                                        <Eye className="w-4 h-4" />
                                    </button>
                                    <a
                                        href={file.url || '#'}
                                        download={file.name}
                                        className="p-2 rounded-lg hover:bg-surface-100 text-surface-400 hover:text-surface-600 transition-all cursor-pointer"
                                        title="Download"
                                    >
                                        <Download className="w-4 h-4" />
                                    </a>
                                    <button
                                        onClick={() => handleDelete(file.id)}
                                        className="p-2 rounded-lg hover:bg-red-50 text-surface-400 hover:text-red-500 transition-all"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </Card>
                    );
                })}

                {filteredFiles.length === 0 && (
                    <div className="text-center py-12 text-surface-400">
                        <FolderOpen className="w-8 h-8 mx-auto mb-3 opacity-40" />
                        <p className="text-sm">No files found</p>
                        <p className="text-xs mt-1 opacity-70">Upload files or generate reports to see them here</p>
                    </div>
                )}
            </div>

            {/* Summary */}
            <div className="flex items-center justify-between text-xs text-surface-400 px-1">
                <span>{files.length} file{files.length !== 1 ? 's' : ''} in directory</span>
                <span>Client: {clientName}</span>
            </div>

            {/* Preview Modal */}
            {previewUrl && (
                <div
                    className="fixed inset-0 z-[100] bg-black/70 flex items-center justify-center p-4"
                    onClick={() => { setPreviewUrl(null); setPreviewName(''); }}
                >
                    <div
                        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-100 bg-surface-50">
                            <h3 className="text-sm font-bold text-surface-900 truncate pr-4">{previewName}</h3>
                            <button
                                onClick={() => { setPreviewUrl(null); setPreviewName(''); }}
                                className="shrink-0 flex items-center gap-1.5 px-3 h-9 rounded-xl hover:bg-red-50 text-surface-500 hover:text-red-500 transition-all text-xs font-semibold"
                            >
                                <X className="w-4 h-4" />
                                Close
                            </button>
                        </div>
                        <iframe src={previewUrl} className="flex-1 w-full border-none" title="Preview" />
                    </div>
                </div>
            )}
        </div>
    );
}
