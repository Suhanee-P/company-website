"""Make an unapproved WebVTT draft from an authorised local recording.

Offline after setup. No microphone, server, credentials, model download or file
upload. Only the explicit --out file is written. Review the text and times.
"""
from __future__ import annotations

import argparse
import html
import json
import math
import os
from pathlib import Path
import re
import subprocess
import sys

RATE = 16_000
MAX_SEC = 30 * 60
MAX_BYTES = 250 * 1024 * 1024
MAX_CUES = 80
MAX_CHARS = 48_000
MAX_LINE = 900
MEDIA = {'.wav', '.ogg', '.mp4', '.mov', '.webm', '.m4a', '.mp3', '.flac'}
LANG = {'de': 'Entwurf. Text und Zeiten vor der Weitergabe prüfen.',
        'en': 'Unreviewed draft. Check wording and timing before sharing.'}


class DraftError(Exception):
    """Non-sensitive explanation for a local operator."""


def stamp(ms: int) -> str:
    if not 0 <= ms <= MAX_SEC * 1000:
        raise DraftError('A time is outside the editor limit.')
    return f"00:{ms//60000:02}:{(ms//1000)%60:02}.{ms%1000:03}"


def words_from_result(raw: str) -> list[tuple[int, int, str]]:
    packet = json.loads(raw)
    if packet.get('text') and not packet.get('result'):
        raise DraftError('The recogniser returned text without word timings.')
    tokens = []
    for item in packet.get('result', []):
        start, end = item['start'], item['end']
        if not all(math.isfinite(t) and 0 <= t <= MAX_SEC for t in (start, end)):
            raise DraftError('Check the recording length and recognised times.')
        word = ' '.join(item['word'].split())
        if not word or re.search(r'[\x00-\x1f\x7f]', word):
            raise DraftError('Unexpected recogniser output. No draft written.')
        tokens.append((round(start*1000), round(end*1000), word))
    return tokens


def make_draft(words: list[tuple[int, int, str]], lang: str, length_ms: int) -> tuple[str, int]:
    if not words:
        raise DraftError('No words with usable timing were detected. Start with manual notes.')
    if not 0 < length_ms <= MAX_SEC * 1000:
        raise DraftError('Use a recording up to 30 minutes.')
    # Pauses, length and punctuation define a first cut for the human reviewer.
    segments = []
    seen_end = 0
    for start, end, word in words:
        if not 0 <= seen_end <= start < end <= length_ms:
            raise DraftError('Overlapping or out-of-range word times. Check the recording.')
        seen_end = end
        if (not segments or start-segments[-1][1] >= 900 or end-segments[-1][0] > 10_000
                or len(segments[-1][2]) + len(word) >= 154
                or segments[-1][2].endswith(('.', '?', '!'))):
            segments.append([start, end, word])
        else:
            segments[-1][1] = end
            segments[-1][2] += ' ' + word
    # A long recording may have more speech turns than the review screen allows.
    # Merge neighboring short turns at the smallest pause. Do not drop words.
    if len(segments) > 2000:
        raise DraftError('Too many segments. Review shorter recordings.')
    while len(segments) > MAX_CUES:
        gaps = [(b[0]-a[1], len(a[2])+len(b[2]), i)
                for i, (a,b) in enumerate(zip(segments, segments[1:]))
                if len(a[2])+1+len(b[2]) <= MAX_LINE and b[0]-a[1] < 3000]
        if not gaps:
            raise DraftError('Too many distinct turns. Review shorter recordings.')
        i = min(gaps)[2]
        a,b = segments[i:i+2]
        segments[i:i+2] = [[a[0], b[1], a[2]+' '+b[2]]]
    parts = ['WEBVTT', 'NOTE '+LANG[lang]]
    for start, end, text in segments:
        if len(text.encode('utf-16-le'))//2 > MAX_LINE:
            raise DraftError('A line is too long for the editor.')
        parts.append(stamp(start)+' --> '+stamp(end)+'\n'+html.escape(text, quote=False))
    result = '\n\n'.join(parts)+'\n'
    if len(result.encode('utf-16-le'))//2 > MAX_CHARS:
        raise DraftError('The draft exceeds the editor limit. Use shorter recordings.')
    return result, len(segments)


def decode(source: Path, model: Path) -> tuple[list[tuple[int, int, str]], int]:
    """Stream PCM into a selected local model. No intermediate media file."""
    if not source.is_file() or source.suffix.lower() not in MEDIA or not 0 < source.stat().st_size <= MAX_BYTES:
        raise DraftError('Select a supported local recording up to 250 MB.')
    if not (model / 'am' / 'final.mdl').is_file():
        raise DraftError('Select an extracted local Vosk model directory.')
    try:
        from vosk import KaldiRecognizer, Model, SetLogLevel
    except ImportError as exc:
        raise DraftError('Install the local recogniser before starting.') from exc
    SetLogLevel(-1)
    recogniser = KaldiRecognizer(Model(str(model.resolve())), RATE)
    recogniser.SetWords(True)
    # Limit FFmpeg to local media containers. Exclude URL protocols and playlists.
    args = ['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-xerror',
            '-protocol_whitelist','file','-format_whitelist','wav,ogg,mp3,flac,matroska,webm,mov,mp4,m4a,3gp,3g2,mj2',
            '-i',str(source.resolve()),'-map','0:a:0','-vn','-sn','-dn',
            '-ac','1','-ar',str(RATE),'-f','s16le','-acodec','pcm_s16le','pipe:1']
    tokens = []
    used = 0
    with subprocess.Popen(args, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                          stderr=subprocess.DEVNULL) as process:
        try:
            while block := process.stdout.read(8000):
                used += len(block)
                if used > RATE * 2 * MAX_SEC:
                    raise DraftError('Keep recordings at or below 30 minutes.')
                if recogniser.AcceptWaveform(block):
                    tokens.extend(words_from_result(recogniser.Result()))
            if process.wait() or not used:
                raise DraftError('No usable audio track. Check format and file integrity.')
            tokens.extend(words_from_result(recogniser.FinalResult()))
        finally:
            if process.poll() is None:
                process.kill()
    return tokens, used*1000//(2*RATE)


def save_new(target: Path, text: str):
    if target.suffix.lower() != '.vtt':
        raise DraftError('Choose a new .vtt file.')
    # Preserve the source, previously checked notes and existing drafts.
    fd = os.open(target, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    try:
        with os.fdopen(fd,'w',encoding='utf-8',newline='\n') as output:
            output.write(text)
    except BaseException:
        target.unlink(missing_ok=True)
        raise


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', type=Path, required=True, help='Authorised local recording')
    parser.add_argument('--model', type=Path, required=True, help='Trusted, extracted local Vosk model')
    parser.add_argument('--language', choices=LANG, required=True, help='Match the local model')
    parser.add_argument('--out', type=Path, required=True, help='New local .vtt draft')
    args = parser.parse_args()
    try:
        if args.out.exists() or args.out.is_symlink():
            raise FileExistsError
        words, length = decode(args.input, args.model)
        text, count = make_draft(words, args.language, length)
        save_new(args.out, text)
    except FileExistsError:
        print('Choose an unused output filename. Nothing was overwritten.', file=sys.stderr)
        return 2
    except DraftError as exc:
        print(str(exc), file=sys.stderr)
        return 2
    except Exception:
        print('Draft failed. Check FFmpeg, the local model, file access and audio format.', file=sys.stderr)
        return 2
    print(f'{count} draft cues. Compare every line with the recording before sharing.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
