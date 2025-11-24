import shutil
import os
import sys

ffmpeg_path = r"TestPath"
print(f"ffmpeg path: {ffmpeg_path}")

if os.path.exists(ffmpeg_path):
    print("ffmpeg found at specified path!")
    import subprocess
    try:
        subprocess.run([ffmpeg_path, "-version"], check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        print("ffmpeg is executable.")
    except Exception as e:
        print(f"Error executing ffmpeg: {e}")
else:
    print("ffmpeg NOT found at specified path.")
    shutil_path = shutil.which("ffmpeg")
    if shutil_path:
         print(f"But found in PATH at: {shutil_path}")
    else:
         print("And NOT found in PATH either.")
