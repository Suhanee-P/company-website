# Draft captions for Field notes

This optional local program is independent of the editor. The public [Field notes](https://aresyntechnologies.com/tools/field-notes) download contains HTML and a bilingual readme. The editor works with text alone, and can pair it with the contributor’s existing recording. It never requests microphone, camera or network transcription access.

Use this program on a separate approved machine to prepare a German or English WebVTT draft from an authorised recording, then review it using the editor. A contributor may instead supply captions from another system in standard SRT or WebVTT form. The editorial workflow has no dependency on a specific recogniser.

## Prepare once

Use a supported Python 3 environment, [FFmpeg](https://ffmpeg.org/download.html) and a trusted local [Vosk](https://alphacephei.com/vosk/install) model. Download packages and the approved model before handling a recording. The Mac test used Python 3.12 and the small German model 0.15 from the [model list](https://alphacephei.com/vosk/models). Model size, origin, licence and language should be checked by the customer first. Models and recordings are excluded from source control and the site.

```sh
cd pilot/field-notes
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
python3 -B -m unittest test_captions
```

## Make a draft

Choose a small non-sensitive test clip and an unused filename in a private folder outside this repository. Explicitly choose which recording to process. The process reads the first sound track and decodes it in memory. A video with no sound will fail. Specify the extracted model folder and the matching language. This is a local step. No service key, account, hosted inference or automatic model download is used.

```sh
.venv/bin/python captions.py \
  --model /path/to/vosk-model-small-de-0.15 \
  --language de \
  --input /private-folder/approved-clip.mp4 \
  --out /private-folder/draft.vtt
```

Use short excerpts. The editor limits a recording to 250 MB and 30 minutes, with at most 80 notes and 48,000 text characters. The local step tries to merge nearby phrases if necessary and refuses an incomplete or oversized draft. Check browser support for both the container and codec. Variable start offsets, multiple tracks, speech overlap or drifting video clocks may need manual alignment.

## Check before handing over

1. Unzip [the standalone editor](https://aresyntechnologies.com/downloads/aresyn-field-notes.zip), open `Field-notes.html` and choose the language. No installation is required to review the file.
2. Choose **Use my notes** and attach the same approved recording and the draft. Choose **Review notes**. Use a timestamp to find its source. Playback keys are opt-in.
3. Check proper names, negations, dimensions, quantities, equipment identifiers and time offsets. Correct or omit unclear statements. Do not treat generated text as approved machine or safety instructions.
4. Have the contributor approve the selected text. An edit or selection change clears acknowledgement. Download only reviewed text. Handle the original, draft, browser session and approved exports under the agreed retention process.

Automatic text can contain confident errors. This is a prototype with no claim of accuracy for workplace audio, speaker identification, industrial hardware or model provenance. No translation, independent sign-off, permanent audit record or authorisation service is provided. The text must always be reviewed.
