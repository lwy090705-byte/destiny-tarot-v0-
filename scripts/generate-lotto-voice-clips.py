#!/usr/bin/env python3
"""『이번 주 행운번호』 내장 번호 음성 클립 생성기.

기기에 TTS 음성이 없는 한국 안드로이드 폰에서도 12개국어 번호가 그 나라 말로
또렷하게 나오도록, edge-tts(무료) + ffmpeg로 가벼운 모노 MP3 클립을 만든다.

결과물: public/audio/lotto/{lang}/
  - 0.mp3 ~ 70.mp3     (로또 1~45 · 연금복권 0~9 · 파워볼 1~69 · 메가밀리언스 1~70)
  - bonus.mp3          ("보너스" / "Bonus" ...)
  - group.mp3          ("조" / "Group" ... — 숫자 없이 쓰는 접두 단어)
  - group-1.mp3 ~ group-5.mp3  (연금복권 조 표기: "1조" / "Group 1")
  - good-luck.mp3      ("행운을 빕니다!" / "Good luck!" ...)

사용법:
  pip install edge-tts
  python scripts/generate-lotto-voice-clips.py                 # 12개국어 전체
  python scripts/generate-lotto-voice-clips.py --langs ko en   # 일부만
  python scripts/generate-lotto-voice-clips.py --force         # 이미 있어도 다시 생성
"""

from __future__ import annotations

import argparse
import asyncio
import os
import subprocess
import sys
import tempfile

import edge_tts

# 앱이 지원하는 12개국어 — lib/lotto-speech.ts의 LANGUAGE_CLIPS와 같은 순서/키
LANGS: dict[str, dict] = {
    "ko": {
        "voice": "ko-KR-InJoonNeural",
        "bonus": "보너스",
        "group": "조",
        "group_label": "{n}조",
        "good_luck": "행운을 빕니다!",
    },
    "en": {
        "voice": "en-US-GuyNeural",
        "bonus": "Bonus",
        "group": "Group",
        "group_label": "Group {n}",
        "good_luck": "Good luck!",
    },
    "ja": {
        "voice": "ja-JP-KeitaNeural",
        "bonus": "ボーナス",
        "group": "組",
        "group_label": "{n}組",
        "good_luck": "幸運を祈ります！",
    },
    "zh": {
        "voice": "zh-CN-YunyangNeural",
        "bonus": "特别号",
        "group": "组",
        "group_label": "{n}组",
        "good_luck": "祝你好运！",
    },
    "es": {
        "voice": "es-ES-AlvaroNeural",
        "bonus": "Extra",
        "group": "Grupo",
        "group_label": "Grupo {n}",
        "good_luck": "¡Mucha suerte!",
    },
    "fr": {
        "voice": "fr-FR-YvesNeural",
        "bonus": "Bonus",
        "group": "Groupe",
        "group_label": "Groupe {n}",
        "good_luck": "Bonne chance !",
    },
    "de": {
        "voice": "de-DE-ChristophNeural",
        "bonus": "Zusatz",
        "group": "Gruppe",
        "group_label": "Gruppe {n}",
        "good_luck": "Viel Glück!",
    },
    "pt": {
        "voice": "pt-BR-AntonioNeural",
        "bonus": "Bônus",
        "group": "Grupo",
        "group_label": "Grupo {n}",
        "good_luck": "Boa sorte!",
    },
    "hi": {
        "voice": "hi-IN-MadhurNeural",
        "bonus": "बोनस",
        "group": "समूह",
        "group_label": "समूह {n}",
        "good_luck": "शुभकामनाएँ!",
    },
    "vi": {
        "voice": "vi-VN-NamMinhNeural",
        "bonus": "Bổ sung",
        "group": "Nhóm",
        "group_label": "Nhóm {n}",
        "good_luck": "Chúc may mắn!",
    },
    "th": {
        "voice": "th-TH-NiwatNeural",
        "bonus": "พิเศษ",
        "group": "กลุ่ม",
        "group_label": "กลุ่ม {n}",
        "good_luck": "ขอให้โชคดี!",
    },
    "id": {
        "voice": "id-ID-ArdiNeural",
        "bonus": "Bonus",
        "group": "Grup",
        "group_label": "Grup {n}",
        "good_luck": "Semoga beruntung!",
    },
}

# 아나운서처럼 조금 또렷하고 빠른 톤
RATE = "+8%"
SAMPLE_RATE = "24000"
BITRATE = "24k"
# 앞뒤 무음을 잘라 첫 음절이 늦게 시작하지 않게 하고, 끝에는 30ms 여백을 둔다.
AUDIO_FILTER = (
    "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.01,"
    "areverse,"
    "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.02,"
    "areverse,"
    "afade=t=in:st=0:d=0.005,"
    "apad=pad_dur=0.03"
)


async def synthesize(text: str, voice: str) -> bytes:
    last_error: Exception | None = None
    for _ in range(4):
        try:
            communicate = edge_tts.Communicate(text, voice, rate=RATE)
            chunks = [chunk["data"] async for chunk in communicate.stream() if chunk["type"] == "audio"]
            data = b"".join(chunks)
            if data:
                return data
        except Exception as error:  # noqa: BLE001 - 네트워크 오류는 재시도
            last_error = error
        await asyncio.sleep(0.6)
    raise RuntimeError(f"edge-tts failed for {text!r} ({voice}): {last_error}")


def encode(raw: bytes, out_path: str) -> None:
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as handle:
        handle.write(raw)
        raw_path = handle.name
    try:
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error", "-i", raw_path,
                "-af", AUDIO_FILTER,
                "-ac", "1", "-ar", SAMPLE_RATE, "-b:a", BITRATE,
                "-codec:a", "libmp3lame", "-map_metadata", "-1",
                out_path,
            ],
            check=True,
        )
    finally:
        os.unlink(raw_path)


def duration_of(path: str) -> float:
    try:
        output = subprocess.run(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "default=nw=1:nk=1", path],
            capture_output=True, text=True, check=True,
        ).stdout.strip()
        return float(output)
    except Exception:  # noqa: BLE001
        return 0.0


def clip_texts(lang: dict) -> list[tuple[str, str]]:
    clips: list[tuple[str, str]] = [(f"{number}.mp3", str(number)) for number in range(0, 71)]
    clips.append(("bonus.mp3", lang["bonus"]))
    clips.append(("group.mp3", lang["group"]))
    clips.extend((f"group-{group}.mp3", lang["group_label"].replace("{n}", str(group))) for group in range(1, 6))
    clips.append(("good-luck.mp3", lang["good_luck"]))
    return clips


async def run_language(code: str, root: str, force: bool, semaphore: asyncio.Semaphore) -> tuple[int, int, float]:
    lang = LANGS[code]
    out_dir = os.path.join(root, code)
    os.makedirs(out_dir, exist_ok=True)
    made = skipped = 0
    total_seconds = 0.0
    failures: list[str] = []

    async def one(name: str, text: str) -> None:
        nonlocal made, skipped, total_seconds
        path = os.path.join(out_dir, name)
        if not force and os.path.exists(path) and os.path.getsize(path) > 300:
            skipped += 1
            total_seconds += duration_of(path)
            return
        async with semaphore:
            try:
                raw = await synthesize(text, lang["voice"])
                await asyncio.to_thread(encode, raw, path)
                made += 1
                total_seconds += duration_of(path)
            except Exception as error:  # noqa: BLE001
                failures.append(f"{code}/{name}: {error}")

    await asyncio.gather(*(one(name, text) for name, text in clip_texts(lang)))
    if failures:
        print("\n".join(failures), file=sys.stderr)
        print(f"[{code}] 실패 {len(failures)}개", file=sys.stderr)
    print(f"[{code}] 생성 {made} · 유지 {skipped} · 재생 길이 합 {total_seconds:.1f}s", flush=True)
    return made, skipped, total_seconds


async def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--langs", nargs="*", default=list(LANGS))
    parser.add_argument("--root", default=os.path.join(os.path.dirname(__file__), "..", "public", "audio", "lotto"))
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--concurrency", type=int, default=6)
    args = parser.parse_args()

    unknown = [code for code in args.langs if code not in LANGS]
    if unknown:
        parser.error(f"지원하지 않는 언어: {unknown}")

    root = os.path.abspath(args.root)
    semaphore = asyncio.Semaphore(args.concurrency)
    for code in args.langs:
        await run_language(code, root, args.force, semaphore)

    total_bytes = 0
    files = 0
    for directory, _, names in os.walk(root):
        for name in names:
            if name.endswith(".mp3"):
                files += 1
                total_bytes += os.path.getsize(os.path.join(directory, name))
    print(f"전체 {files}개 파일 · {total_bytes / 1024:.0f}KB ({total_bytes / 1024 / 1024:.2f}MB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
