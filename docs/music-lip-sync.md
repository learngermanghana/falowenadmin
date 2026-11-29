# Reusable actor lip-sync (admin)
No new Vercel functions, scheduled jobs, video uploads, or paid AI APIs. The existing browser renderer handles preview and local export. Actors and backgrounds are reusable code; existing scene overrides are preserved.
## Analyse once outside Vercel
Install FFmpeg (including ffprobe) and Rhubarb Lip Sync in a local environment or Colab. Run:
```sh
python scripts/generate_music_lipsync.py song.mp3 --vocals isolated-vocals.wav
```
The optional stem must start at the same time and have the same duration as the exact published MP3. A mixed recording can also be used without --vocals, but music may reduce recognition quality. Rhubarb phonetic mode is language-independent, not a guaranteed German/Kiswahili singing alignment; manually review results.
In Music Studio select the matching song and Adaptive Story Animation, choose an actor and import the generated .lipsync.json. The browser verifies the original audio SHA-256. Preview and export use the same absolute audio timing, including clips. Only the lead actor sings; no cues means the mouth stays at rest. Download the sidecar as a portable backup; the local cache can be restored after verifying the recording. Finished video export remains a local download. No new cloud storage is required.
## Scope
This PR implements admin preview/export. Sharing animation metadata across devices via R2 and integrating live playback into learner-facing music, workbook and teaching slides require separate integration. The initial named cast is drawn in Canvas, not a commissioned illustrated character rig.
