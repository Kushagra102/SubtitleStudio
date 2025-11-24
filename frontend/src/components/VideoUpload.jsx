import React, { useState, useRef } from 'react';
import { Upload, FileVideo, CheckCircle, AlertCircle } from 'lucide-react';
import axios from 'axios';

const VideoUpload = ({ onTranscriptionComplete }) => {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setError(null);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const selectedFile = e.dataTransfer.files[0];
        if (selectedFile && selectedFile.type.startsWith('video/')) {
            setFile(selectedFile);
            setError(null);
        } else {
            setError('Please upload a valid video file.');
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setLoading(true);
        setError(null);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await axios.post('http://localhost:8000/transcribe', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                onUploadProgress: (progressEvent) => {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setUploadProgress(percentCompleted);
                },
            });

            onTranscriptionComplete(response.data, file);
        } catch (err) {
            console.error(err);
            setError('Failed to transcribe video. Ensure backend is running and ffmpeg is installed.');
        } finally {
            setLoading(false);
            setUploadProgress(0);
        }
    };

    return (
        <div className="glass" style={{ padding: '2rem', textAlign: 'center', marginBottom: '2rem' }}>
            <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                style={{
                    border: '2px dashed var(--glass-border)',
                    borderRadius: '12px',
                    padding: '3rem',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    background: file ? 'rgba(0, 210, 255, 0.05)' : 'transparent'
                }}
                onClick={() => fileInputRef.current.click()}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="video/*"
                    style={{ display: 'none' }}
                />

                {file ? (
                    <div>
                        <FileVideo size={48} color="var(--accent-color)" />
                        <p style={{ marginTop: '1rem', fontSize: '1.1rem' }}>{file.name}</p>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                            {(file.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                    </div>
                ) : (
                    <div>
                        <Upload size={48} color="var(--text-secondary)" />
                        <p style={{ marginTop: '1rem', fontSize: '1.1rem' }}>Click or Drag & Drop Video Here</p>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Supports MP4, AVI, MOV</p>
                    </div>
                )}
            </div>

            {error && (
                <div style={{ marginTop: '1rem', color: '#ff4b4b', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                    <AlertCircle size={16} />
                    <span>{error}</span>
                </div>
            )}

            {loading && (
                <div style={{ marginTop: '1rem' }}>
                    <div className="loader"></div>
                    <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
                        {uploadProgress < 100 ? `Uploading... ${uploadProgress}%` : 'Transcribing... (This may take a while)'}
                    </p>
                </div>
            )}

            <button
                className="btn"
                style={{ marginTop: '2rem', width: '100%', opacity: file && !loading ? 1 : 0.5, pointerEvents: file && !loading ? 'auto' : 'none' }}
                onClick={handleUpload}
            >
                {loading ? 'Processing...' : 'Start Transcription'}
            </button>
        </div>
    );
};

export default VideoUpload;
