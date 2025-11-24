from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import shutil
import os
import json
from transcribe import transcribe_video
from video_processing import burn_subtitles

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.post("/transcribe")
async def transcribe_endpoint(file: UploadFile = File(...)):
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        transcription_result = transcribe_video(file_path)
        
        return {
            "srt": transcription_result["srt"],
            "chunks": transcription_result["chunks"]
        }
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"Error during transcription: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(file_path):
            os.remove(file_path)

@app.post("/burn")
async def burn_endpoint(
    file: UploadFile = File(...),
    srt: str = Form(...),
    styleConfig: str = Form(...)
):
    video_path = os.path.join(UPLOAD_DIR, f"temp_{file.filename}")
    srt_path = os.path.join(UPLOAD_DIR, "temp.srt")
    output_path = os.path.join(UPLOAD_DIR, f"output_{file.filename}")
    
    try:
        with open(video_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        with open(srt_path, "w", encoding="utf-8") as f:
            f.write(srt)
        
        style_config = json.loads(styleConfig)
        
        burn_subtitles(video_path, srt_path, output_path, style_config)
        
        return FileResponse(
            output_path,
            media_type="video/mp4",
            filename=f"subtitled_{file.filename}"
        )
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"Error during burning: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(video_path):
            os.remove(video_path)
        if os.path.exists(srt_path):
            os.remove(srt_path)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
