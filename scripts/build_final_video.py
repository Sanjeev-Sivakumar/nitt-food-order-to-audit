import os
import subprocess
import glob

RAW_VIDEO_DIR = "demo_video_gen/raw_video"
MASTER_AUDIO = "demo_video_gen/master_audio.mp3"
SUBTITLES = "demo_video_gen/subtitles.srt"
OUTPUT_VIDEO = "demo_video_gen/Order_to_Audit_NITT_Full_Demo.mp4"

def get_duration(file_path):
    cmd = [
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        file_path
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return float(res.stdout.strip())

def main():
    webm_files = glob.glob(os.path.join(RAW_VIDEO_DIR, "*.webm"))
    if not webm_files:
        raise FileNotFoundError("No raw webm video found in " + RAW_VIDEO_DIR)
    
    # Sort by creation time to get latest
    raw_video = max(webm_files, key=os.path.getctime)
    raw_duration = get_duration(raw_video)
    audio_duration = get_duration(MASTER_AUDIO)
    
    print(f"Raw Video: {raw_video} ({raw_duration:.2f}s)")
    print(f"Master Audio: {MASTER_AUDIO} ({audio_duration:.2f}s)")

    # Subtitle styling formatted for ffmpeg filter:
    # Arial font, size 20, white text, black box outline (BorderStyle=3), bottom center alignment
    sub_path_escaped = os.path.abspath(SUBTITLES).replace("\\", "/").replace(":", "\\:")
    sub_style = "FontName=Arial,FontSize=20,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BackColour=&H90000000,BorderStyle=3,Outline=1,Shadow=0,Alignment=2,MarginV=35"

    vf_filter = f"subtitles='{sub_path_escaped}':force_style='{sub_style}'"

    print("\nEncoding 1080p final video with Ryan audio and YouTube-style subtitles...")
    cmd = [
        "ffmpeg", "-y",
        "-i", raw_video,
        "-i", MASTER_AUDIO,
        "-vf", vf_filter,
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "20",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-shortest",
        OUTPUT_VIDEO
    ]
    subprocess.run(cmd, check=True)
    
    final_duration = get_duration(OUTPUT_VIDEO)
    file_size_mb = os.path.getsize(OUTPUT_VIDEO) / (1024 * 1024)
    print(f"\nSUCCESS! Final video generated:")
    print(f"Path: {os.path.abspath(OUTPUT_VIDEO)}")
    print(f"Duration: {final_duration:.2f} seconds ({final_duration/60:.2f} minutes)")
    print(f"File Size: {file_size_mb:.2f} MB")

if __name__ == "__main__":
    main()
