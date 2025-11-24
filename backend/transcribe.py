import torch
from transformers import AutoModelForSpeechSeq2Seq, AutoProcessor, pipeline
import ffmpeg
import os
import math

device = "cuda:0" if torch.cuda.is_available() else "cpu"
torch_dtype = torch.float16 if torch.cuda.is_available() else torch.float32

model_id = "Oriserve/Whisper-Hindi2Hinglish-Apex"

print(f"Loading model {model_id} on {device}...")
model = AutoModelForSpeechSeq2Seq.from_pretrained(
    model_id,
    torch_dtype=torch_dtype,
    low_cpu_mem_usage=True,
    use_safetensors=True
)
model.to(device)

processor = AutoProcessor.from_pretrained(model_id)

pipe = pipeline(
    "automatic-speech-recognition",
    model=model,
    tokenizer=processor.tokenizer,
    feature_extractor=processor.feature_extractor,
    torch_dtype=torch_dtype,
    device=device,
    generate_kwargs={
        "task": "transcribe",
        "language": "en"
    }
)

def format_timestamp(seconds: float) -> str:
    """Converts seconds to SRT timestamp format (HH:MM:SS,mmm)."""
    if seconds is None:
        return "00:00:00,000"
    
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    millis = int((seconds - int(seconds)) * 1000)
    
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"

def generate_srt_from_words(word_chunks):
    srt_entries = []
    words_per_line = 6 
    index = 1
    
    i = 0
    while i < len(word_chunks):
        batch = word_chunks[i:i + words_per_line]
        if not batch:
            break
        start_time = batch[0]["timestamp"][0]
        end_time = batch[-1]["timestamp"][1]
        
        if start_time is None:
            start_time = 0
        if end_time is None:
            end_time = start_time + 2.0
        
        text = ' '.join([w["text"] for w in batch])
        
        start_str = format_timestamp(start_time)
        end_str = format_timestamp(end_time)
        
        srt_entries.append(f"{index}\n{start_str} --> {end_str}\n{text}\n")
        
        index += 1
        i += words_per_line
    
    return "\n".join(srt_entries)

def transcribe_video(video_path: str) -> dict:
    """
    Extracts audio from video and transcribes it, returning SRT content and word chunks.
    """
    print(f"Processing {video_path}...")
    
    audio_path = "temp_audio.wav"
    try:
        ffmpeg_exe = r"TestPath"
        print(f"Using ffmpeg from: {ffmpeg_exe}")
        
        if not os.path.exists(ffmpeg_exe):
             print(f"Warning: FFmpeg not found at {ffmpeg_exe}, falling back to imageio_ffmpeg")
             import imageio_ffmpeg
             ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()

        print(f"Attempting to extract audio using ffmpeg...")
        (
            ffmpeg
            .input(video_path)
            .output(audio_path, ac=1, ar=16000)
            .overwrite_output()
            .run(cmd=ffmpeg_exe, quiet=True)
        )
        print("Audio extraction successful.")
    except ffmpeg.Error as e:
        print(f"FFmpeg error: {e.stderr.decode() if e.stderr else str(e)}")
        raise RuntimeError("Failed to extract audio from video (ffmpeg error)")
    except FileNotFoundError:
        print("Error: ffmpeg binary not found. Please ensure ffmpeg is in your PATH.")
        print(f"Current PATH: {os.environ['PATH']}")
        raise RuntimeError("ffmpeg binary not found")
    except Exception as e:
        print(f"Unexpected error during audio extraction: {e}")
        raise RuntimeError(f"Audio extraction failed: {e}")

    print("Transcribing...")
    
    try:
        result = pipe(audio_path, return_timestamps="word")
        raw_chunks = result["chunks"]
        
        word_chunks = []
        if raw_chunks and "words" in raw_chunks[0]:
             for segment in raw_chunks:
                for word in segment["words"]:
                    word_chunks.append(word)
        else:
            word_chunks = raw_chunks

    except Exception as e:
        print(f"Word timestamps not supported ({e}), falling back to segment interpolation.")
        
        result = pipe(audio_path, return_timestamps=True)
        
        word_chunks = []
        for chunk in result["chunks"]:
            text = chunk["text"].strip()
            start, end = chunk["timestamp"]
            if start is None: start = 0.0
            if end is None: end = start + 5.0
            
            words = text.split()
            if not words:
                continue
                
            duration = end - start
            word_duration = duration / len(words)
            
            for i, word in enumerate(words):
                word_start = start + (i * word_duration)
                word_end = word_start + word_duration
                word_chunks.append({
                    "text": word,
                    "timestamp": (word_start, word_end)
                })

    srt_content = generate_srt_from_words(word_chunks)

    sanitized_words = []
    for chunk in word_chunks:
        start, end = chunk["timestamp"]
        if start is None: start = 0.0
        if end is None: end = start + 0.5
        
        sanitized_words.append({
            "text": chunk["text"],
            "timestamp": [start, end]
        })

    if os.path.exists(audio_path):
        os.remove(audio_path)
        
    return {
        "srt": srt_content,
        "chunks": sanitized_words
    }

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1:
        video_file = sys.argv[1]
        result = transcribe_video(video_file)
        print(result["srt"])
        with open(video_file.rsplit('.', 1)[0] + ".srt", "w", encoding="utf-8") as f:
            f.write(result["srt"])
