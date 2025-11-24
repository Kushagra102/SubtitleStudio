# 🎬 SubtitleStudio

**AI-Powered Hinglish Video Transcription & Subtitle Burning Tool**

Transform your Hinglish videos into professional content with automatic transcription, interactive karaoke-style editing, and customizable subtitle burning.

## ✨ Features

- 🎯 **AI Transcription**: Automatic Hinglish to English transcription using Whisper
- 🎤 **Karaoke Highlighting**: Word-by-word interactive highlighting synced with video playback
- ✏️ **Live Editing**: Edit subtitles in real-time with instant visual feedback
- 🎨 **Style Customization**: Control font size, color, and positioning
- 🔥 **Subtitle Burning**: Permanently embed Netflix-style subtitles into your videos
- 💾 **Export Options**: Download SRT files or final videos with burned subtitles

---

## 🚀 Quick Start

### Prerequisites

- **Python 3.8+**
- **Node.js 16+**
- **FFmpeg** (required for video processing)

#### Install FFmpeg

```bash
scoop install ffmpeg
```

---

## 📦 Installation

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd AudioTranscribing
```

### 2. Backend Setup

#### Option A: Using Virtual Environment (venv)

```bash
cd backend

# Create virtual environment
python -m venv env

# Activate virtual environment
# Windows:
.\env\Scripts\activate
# macOS/Linux:
source env/bin/activate

# Install dependencies
pip install -r requirements.txt
```

#### Option B: Using Conda

```bash
cd backend

# Create conda environment
conda create -n subtitlestudio python=3.10

# Activate conda environment
conda activate subtitlestudio

# Install dependencies
pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install
```

---

## 🎮 Running the Application

### Start the Backend Server

```bash
cd backend

# Activate environment
# If using venv:
.\env\Scripts\activate  # Windows
# source env/bin/activate  # macOS/Linux

# If using conda:
# conda activate subtitlestudio

# Start the FastAPI server
python -m uvicorn main:app --reload
```

The backend will run on `http://localhost:8000`

### Start the Frontend

Open a new terminal:

```bash
cd frontend

# Start the development server
npm run dev
```

The frontend will run on `http://localhost:5173`

---

## 📖 Usage

1. **Upload Video**: Drag and drop or select your Hinglish video file
2. **Transcription**: Wait for AI transcription to complete
3. **Edit**: 
   - Use **Interactive Mode** for karaoke-style highlighting
   - Switch to **Raw SRT** to manually edit text
4. **Customize**: 
   - Adjust font size, color, and position
   - Preview changes in real-time
5. **Export**:
   - Download SRT file only
   - **Burn & Export** to permanently embed subtitles in video

---

## 🛠️ Tech Stack

### Backend
- **FastAPI**: Modern Python web framework
- **Transformers**: Hugging Face finetuned Whisper AI model
- **FFmpeg-Python**: Video/audio processing
- **PyTorch**: ML model inference

### Frontend
- **React**: UI framework
- **Vite**: Build tool
- **Lucide React**: Icons
- **Axios**: HTTP client

---

## 📁 Project Structure

```
AudioTranscribing/
├── backend/
│   ├── main.py                 # FastAPI server
│   ├── transcribe.py           # AI transcription logic
│   ├── video_processing.py     # Subtitle burning
│   ├── requirements.txt        # Python dependencies
│   └── uploads/                # Temporary file storage
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # Main React component
│   │   ├── components/        # UI components
│   │   └── index.css          # Global styles
│   ├── package.json           # Node dependencies
│   └── vite.config.js         # Vite configuration
│
└── README.md
```

---

## ⚙️ Configuration

### FFmpeg Path (Optional)

If FFmpeg is not in your system PATH, update the hardcoded path in:
- `backend/transcribe.py` (line ~84)
- `backend/video_processing.py` (line ~24)

Replace `"TestPath"` with your actual FFmpeg executable path.

---

## 🐛 Troubleshooting

### Backend Issues

**Error: "FFmpeg not found"**
```bash
# Verify FFmpeg installation
ffmpeg -version

# If not installed:
scoop install ffmpeg
```

**Error: "ModuleNotFoundError"**
```bash
# Reinstall dependencies
pip install -r requirements.txt
```

### Frontend Issues

**Error: "Cannot find module"**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

## 📝 License

This project is licensed under the MIT License.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

---

## 💡 Tips

- **First Run**: The AI model will download automatically (~1.5GB). This may take a few minutes.
- **Video Formats**: Supports MP4, AVI, MOV, MKV
- **Subtitle Style**: Netflix-style subtitles appear 5-7 words at a time for optimal readability
- **Performance**: GPU acceleration (CUDA) will be used if available

---

**Built with ❤️ using AI and modern web technologies**
