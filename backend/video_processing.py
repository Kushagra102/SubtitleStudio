import ffmpeg
import os

def rgb_to_ass_color(hex_color):
    """Convert RGB hex color (#RRGGBB) to ASS format (&HBBGGRR)"""
    hex_color = hex_color.lstrip('#')
    
    r = int(hex_color[0:2], 16)
    g = int(hex_color[2:4], 16)
    b = int(hex_color[4:6], 16)
    
    return f"&H00{b:02X}{g:02X}{r:02X}"

def burn_subtitles(video_path, srt_path, output_path, style_config):
    """
    Burn subtitles into video with custom styling.
    
    Args:
        video_path: Path to input video
        srt_path: Path to SRT file
        output_path: Path for output video
        style_config: Dict with 'fontSize', 'color', 'position'
    """
    ffmpeg_exe = r"TestPath"
    
    if not os.path.exists(ffmpeg_exe):
        ffmpeg_exe = "ffmpeg"
    
    font_size = style_config.get('fontSize', 20)
    color = style_config.get('color', '#FFFFFF')
    position = style_config.get('position', 'bottom')
    
    ass_color = rgb_to_ass_color(color)
    
    if position == 'top':
        alignment = 8
        margin_v = 30
    else:  # bottom
        alignment = 2
        margin_v = 30
    
    force_style = (
        f"FontName=Arial,"
        f"FontSize={font_size},"
        f"PrimaryColour={ass_color},"
        f"BackColour=&H80000000,"
        f"Outline=0,
        f"Shadow=0,
        f"Alignment={alignment},"
        f"MarginV={margin_v}"
    )
    
    print(f"Burning subtitles with style: {force_style}")
    
    srt_path_ffmpeg = srt_path.replace('\\', '/')
    
    try:
        (
            ffmpeg
            .input(video_path)
            .output(
                output_path,
                vf=f"subtitles={srt_path_ffmpeg}:force_style='{force_style}'",
                **{'c:a': 'copy'}
            )
            .overwrite_output()
            .run(cmd=ffmpeg_exe, capture_stdout=True, capture_stderr=True)
        )
        print(f"Successfully created video with subtitles: {output_path}")
        return True
    except ffmpeg.Error as e:
        print(f"FFmpeg error: {e.stderr.decode() if e.stderr else str(e)}")
        raise RuntimeError(f"Failed to burn subtitles: {e}")
