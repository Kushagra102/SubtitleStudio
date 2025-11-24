import React, { useState, useEffect, useRef } from 'react';
import { Download } from 'lucide-react';

const TranscriptionDisplay = ({ srtContent, chunks, videoFile }) => {
    const [editableSrt, setEditableSrt] = useState(srtContent);
    const [videoUrl, setVideoUrl] = useState(null);
    const [currentTime, setCurrentTime] = useState(0);
    const [viewMode, setViewMode] = useState('interactive');
    const [displayChunks, setDisplayChunks] = useState(chunks);
    const [subtitleStyle, setSubtitleStyle] = useState({
        fontSize: 20,
        color: '#FFFFFF',
        position: 'bottom'
    });
    const [isExporting, setIsExporting] = useState(false);
    const videoRef = useRef(null);
    const activeChunkRef = useRef(null);

    useEffect(() => {
        if (videoFile) {
            const url = URL.createObjectURL(videoFile);
            setVideoUrl(url);
            return () => URL.revokeObjectURL(url);
        }
    }, [videoFile]);

    useEffect(() => {
        setDisplayChunks(chunks);
        setEditableSrt(srtContent);
    }, [chunks, srtContent]);

    const parseTime = (timeStr) => {
        if (!timeStr) return 0;
        const [time, millis] = timeStr.split(',');
        const [hours, minutes, seconds] = time.split(':').map(Number);
        return (hours * 3600) + (minutes * 60) + seconds + (parseInt(millis) / 1000);
    };

    const parseSrtToChunks = (srtText) => {
        const newChunks = [];
        const blocks = srtText.trim().split(/\n\s*\n/);

        blocks.forEach(block => {
            const lines = block.split('\n');
            if (lines.length < 3) return;

            const timeLine = lines[1];
            if (!timeLine.includes('-->')) return;

            const [startStr, endStr] = timeLine.split(' --> ');
            const start = parseTime(startStr.trim());
            const end = parseTime(endStr.trim());

            const text = lines.slice(2).join(' ').trim();
            const words = text.split(/\s+/);

            if (words.length > 0) {
                const duration = end - start;
                const wordDuration = duration / words.length;

                words.forEach((word, i) => {
                    newChunks.push({
                        text: word,
                        timestamp: [
                            start + (i * wordDuration),
                            start + ((i + 1) * wordDuration)
                        ]
                    });
                });
            }
        });
        return newChunks;
    };

    const handleViewModeChange = (mode) => {
        if (mode === 'interactive') {
            const updatedChunks = parseSrtToChunks(editableSrt);
            setDisplayChunks(updatedChunks);
        }
        setViewMode(mode);
    };

    useEffect(() => {
        if (activeChunkRef.current && viewMode === 'interactive') {
            activeChunkRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, [currentTime, viewMode]);

    useEffect(() => {
        let animationFrameId;

        const updateTime = () => {
            if (videoRef.current && !videoRef.current.paused) {
                setCurrentTime(videoRef.current.currentTime);
                animationFrameId = requestAnimationFrame(updateTime);
            }
        };

        const handlePlay = () => {
            animationFrameId = requestAnimationFrame(updateTime);
        };

        const handlePause = () => {
            cancelAnimationFrame(animationFrameId);
        };

        const videoElement = videoRef.current;
        if (videoElement) {
            videoElement.addEventListener('play', handlePlay);
            videoElement.addEventListener('pause', handlePause);
            videoElement.addEventListener('timeupdate', () => setCurrentTime(videoElement.currentTime));
        }

        return () => {
            if (videoElement) {
                videoElement.removeEventListener('play', handlePlay);
                videoElement.removeEventListener('pause', handlePause);
                videoElement.removeEventListener('timeupdate', () => setCurrentTime(videoElement.currentTime));
            }
            cancelAnimationFrame(animationFrameId);
        };
    }, [videoUrl]);

    const handleChunkClick = (startTime) => {
        if (videoRef.current) {
            videoRef.current.currentTime = startTime;
            videoRef.current.play();
        }
    };

    const handleDownload = () => {
        const element = document.createElement("a");
        const file = new Blob([editableSrt], { type: 'text/plain' });
        element.href = URL.createObjectURL(file);
        element.download = "transcription.srt";
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    };

    const handleExport = async () => {
        if (!videoFile) {
            alert('No video file loaded');
            return;
        }

        setIsExporting(true);

        try {
            const formData = new FormData();
            formData.append('file', videoFile);
            formData.append('srt', editableSrt);
            formData.append('styleConfig', JSON.stringify(subtitleStyle));

            const response = await fetch('http://localhost:8000/burn', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error('Failed to burn subtitles');
            }

            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `subtitled_${videoFile.name}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Export error:', error);
            alert('Failed to export video. Please check console for details.');
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="glass" style={{ padding: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', minHeight: '80vh' }}>
            {/* Video Preview Section */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ marginBottom: '1rem', color: 'var(--accent-color)' }}>Video Preview</h3>
                {videoUrl ? (
                    <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--glass-border)', background: '#000' }}>
                        <video
                            ref={videoRef}
                            controls
                            style={{ width: '100%', display: 'block', maxHeight: '50vh' }}
                        >
                            <source src={videoUrl} type={videoFile.type} />
                            Your browser does not support the video tag.
                        </video>
                    </div>
                ) : (
                    <div style={{
                        height: '300px',
                        background: 'rgba(0,0,0,0.2)',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--text-secondary)'
                    }}>
                        No Video Loaded
                    </div>
                )}

                {/* Style Controls */}
                <div style={{
                    marginTop: '1rem',
                    padding: '1rem',
                    background: 'rgba(0,0,0,0.2)',
                    borderRadius: '8px',
                    border: '1px solid var(--glass-border)'
                }}>
                    <h4 style={{ margin: '0 0 0.75rem 0', color: 'var(--accent-color)', fontSize: '0.9rem' }}>
                        Subtitle Style
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                                Font Size: {subtitleStyle.fontSize}px
                            </label>
                            <input
                                type="range"
                                min="16"
                                max="48"
                                value={subtitleStyle.fontSize}
                                onChange={(e) => setSubtitleStyle({ ...subtitleStyle, fontSize: parseInt(e.target.value) })}
                                style={{ width: '100%' }}
                            />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                                Color
                            </label>
                            <input
                                type="color"
                                value={subtitleStyle.color}
                                onChange={(e) => setSubtitleStyle({ ...subtitleStyle, color: e.target.value })}
                                style={{ width: '100%', height: '32px', cursor: 'pointer', borderRadius: '4px' }}
                            />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                                Position
                            </label>
                            <select
                                value={subtitleStyle.position}
                                onChange={(e) => setSubtitleStyle({ ...subtitleStyle, position: e.target.value })}
                                style={{
                                    width: '100%',
                                    padding: '6px',
                                    background: 'rgba(0,0,0,0.3)',
                                    color: 'var(--text-primary)',
                                    border: '1px solid var(--glass-border)',
                                    borderRadius: '4px'
                                }}
                            >
                                <option value="bottom">Bottom</option>
                                <option value="top">Top</option>
                            </select>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                            <button
                                onClick={handleExport}
                                disabled={isExporting}
                                className="btn"
                                style={{
                                    width: '100%',
                                    opacity: isExporting ? 0.6 : 1,
                                    cursor: isExporting ? 'not-allowed' : 'pointer',
                                    fontSize: '0.85rem',
                                    padding: '8px'
                                }}
                            >
                                {isExporting ? 'Exporting...' : '🎬 Burn & Export'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Transcription Section */}
            <div style={{ display: 'flex', flexDirection: 'column', maxHeight: '85vh', overflow: 'hidden' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <h3 style={{ margin: 0, color: 'var(--accent-color)' }}>Transcription</h3>
                        <div style={{ display: 'flex', background: 'rgba(0,0,0,0.2)', borderRadius: '6px', padding: '2px' }}>
                            <button
                                onClick={() => handleViewModeChange('interactive')}
                                style={{
                                    background: viewMode === 'interactive' ? 'var(--accent-color)' : 'transparent',
                                    color: viewMode === 'interactive' ? '#fff' : 'var(--text-secondary)',
                                    border: 'none',
                                    padding: '4px 12px',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '0.8rem'
                                }}
                            >
                                Interactive
                            </button>
                            <button
                                onClick={() => handleViewModeChange('raw')}
                                style={{
                                    background: viewMode === 'raw' ? 'var(--accent-color)' : 'transparent',
                                    color: viewMode === 'raw' ? '#fff' : 'var(--text-secondary)',
                                    border: 'none',
                                    padding: '4px 12px',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '0.8rem'
                                }}
                            >
                                Raw SRT
                            </button>
                        </div>
                    </div>
                    <button
                        onClick={handleDownload}
                        style={{
                            background: 'transparent',
                            border: '1px solid var(--accent-color)',
                            color: 'var(--accent-color)',
                            padding: '8px 16px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontSize: '0.85rem'
                        }}
                    >
                        <Download size={16} /> Export SRT
                    </button>
                </div>

                {viewMode === 'interactive' ? (
                    <div style={{
                        flex: 1,
                        overflowY: 'auto',
                        background: 'rgba(0, 0, 0, 0.2)',
                        borderRadius: '8px',
                        padding: '1.5rem',
                        border: '1px solid var(--glass-border)',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignContent: 'flex-start',
                        gap: '4px'
                    }}>
                        {displayChunks && displayChunks.map((chunk, index) => {
                            const adjustedTime = currentTime + 0.25;
                            const isPlayed = adjustedTime >= chunk.timestamp[0];
                            const isCurrent = adjustedTime >= chunk.timestamp[0] && adjustedTime <= chunk.timestamp[1];

                            return (
                                <span
                                    key={index}
                                    ref={isCurrent ? activeChunkRef : null}
                                    onClick={() => handleChunkClick(chunk.timestamp[0])}
                                    style={{
                                        padding: '2px 4px',
                                        borderRadius: '4px',
                                        background: isCurrent ? 'rgba(0, 210, 255, 0.2)' : 'transparent',
                                        color: isPlayed ? '#fff' : 'var(--text-secondary)',
                                        textShadow: isPlayed ? '0 0 10px rgba(255, 255, 255, 0.3)' : 'none',
                                        cursor: 'pointer',
                                        transition: 'all 0.1s ease',
                                        fontSize: '1.1rem',
                                        fontWeight: isPlayed ? '600' : '400'
                                    }}
                                >
                                    {chunk.text}
                                </span>
                            );
                        })}
                    </div>
                ) : (
                    <textarea
                        value={editableSrt}
                        onChange={(e) => setEditableSrt(e.target.value)}
                        style={{
                            flex: 1,
                            width: '100%',
                            background: 'rgba(0, 0, 0, 0.3)',
                            border: '1px solid var(--glass-border)',
                            borderRadius: '8px',
                            color: 'var(--text-primary)',
                            padding: '1rem',
                            fontFamily: 'monospace',
                            fontSize: '0.9rem',
                            resize: 'none',
                            outline: 'none'
                        }}
                        spellCheck="false"
                    />
                )}
            </div>
        </div>
    );
};

export default TranscriptionDisplay;
