"""Local disk storage for uploads (Architecture doc, Section 9).

Files live under backend/static/ and are served by the StaticFiles mount at /static.
The DB only ever stores the relative path, e.g. "profile_pics/3f2a....png".
"""
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile, status

STATIC_DIR = Path(__file__).resolve().parent.parent / "static"
MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB (pictures, resumes)
MAX_VOICE_NOTE_BYTES = 2 * 1024 * 1024  # 2 MB: ~60s of voice in any of the formats below

# content type -> (extension, signatures). A signature is (offset, bytes): the file must contain
# those bytes at that offset. Most formats start at 0; MP4/M4A has "ftyp" at byte 4.
IMAGE_TYPES = {
    "image/jpeg": (".jpg", ((0, b"\xff\xd8\xff"),)),
    "image/png": (".png", ((0, b"\x89PNG\r\n\x1a\n"),)),
}
PDF_TYPES = {
    "application/pdf": (".pdf", ((0, b"%PDF"),)),
}
_MP4 = ((4, b"ftyp"),)
_MP3 = ((0, b"ID3"), (0, b"\xff\xfb"), (0, b"\xff\xf3"), (0, b"\xff\xf2"))
AUDIO_TYPES = {
    # Chrome / Firefox MediaRecorder record webm (opus). Browsers sometimes label it video/webm.
    "audio/webm": (".webm", ((0, b"\x1a\x45\xdf\xa3"),)),
    "video/webm": (".webm", ((0, b"\x1a\x45\xdf\xa3"),)),
    "audio/ogg": (".ogg", ((0, b"OggS"),)),
    # Safari MediaRecorder records mp4/aac. Uploaded voice memos are usually m4a.
    "audio/mp4": (".m4a", _MP4),
    "audio/x-m4a": (".m4a", _MP4),
    "audio/m4a": (".m4a", _MP4),
    "audio/mpeg": (".mp3", _MP3),
}


def public_url(relative_path: str | None) -> str | None:
    return f"/static/{relative_path}" if relative_path else None


async def save_upload(file: UploadFile, folder: str, allowed: dict, max_bytes: int = MAX_UPLOAD_BYTES) -> str:
    """Validate type + size + file signature, write to static/<folder>/, return the relative path."""
    # MediaRecorder sends e.g. "audio/webm;codecs=opus": compare without the parameters
    content_type = (file.content_type or "").split(";")[0].strip().lower()

    if content_type not in allowed:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail=f"Unsupported file type '{file.content_type}'. Allowed: {', '.join(allowed)}"
        )

    data = await file.read(max_bytes + 1)
    if len(data) > max_bytes:
        raise HTTPException(status_code=status.HTTP_413_CONTENT_TOO_LARGE, detail=f"File is larger than {max_bytes // (1024 * 1024)} MB")

    extension, signatures = allowed[content_type]
    if not any(data[offset:offset + len(sig)] == sig for offset, sig in signatures):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File contents do not match its declared type"
        )

    target_dir = STATIC_DIR / folder
    target_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid.uuid4().hex}{extension}"
    (target_dir / filename).write_bytes(data)

    return f"{folder}/{filename}"


def delete_file(relative_path: str | None) -> None:
    if relative_path:
        (STATIC_DIR / relative_path).unlink(missing_ok=True)
