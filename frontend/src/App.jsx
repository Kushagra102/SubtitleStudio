import React, { useState } from 'react';
import VideoUpload from './components/VideoUpload';
import TranscriptionDisplay from './components/TranscriptionDisplay';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  const [transcriptionData, setTranscriptionData] = useState(null);
  const [videoFile, setVideoFile] = useState(null);

  const handleTranscriptionComplete = (data, file) => {
    setTranscriptionData(data);
    setVideoFile(file);
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Hinglish Transcriber</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          AI-powered video transcription and embedding
        </p>
      </header>

      <main>
        {!transcriptionData ? (
          <VideoUpload onTranscriptionComplete={handleTranscriptionComplete} />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <button
              className="btn"
              style={{ alignSelf: 'flex-start', background: 'transparent', border: '1px solid var(--glass-border)' }}
              onClick={() => { setTranscriptionData(null); setVideoFile(null); }}
            >
              ← Upload New Video
            </button>
            <ErrorBoundary>
              <TranscriptionDisplay
                srtContent={transcriptionData.srt}
                chunks={transcriptionData.chunks}
                videoFile={videoFile}
              />
            </ErrorBoundary>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
