"""Storage for uploads (Architecture doc, Section 9).

Locally, files live under backend/static/ and are served by the StaticFiles mount at /static.
The DB stores the relative path, e.g. "profile_pics/3f2a....png".

When BLOB_READ_WRITE_TOKEN is set (on Vercel, where the disk is read-only) files go to
Vercel Blob instead and the DB stores the full public URL.
"""
import os
import uuid
from pathlib import Path

from dotenv import load_dotenv
from fastapi import HTTPException, UploadFile, status

load_dotenv()

STATIC_DIR = Path(__file__).resolve().parent.parent / "static"
USE_BLOB = bool(os.getenv("BLOB_READ_WRITE_TOKEN"))
MAX_UPLOAD_BYTES = 4 * 1024 * 1024  # 4 MB (pictures, resumes). Vercel caps request bodies at 4.5 MB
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


def _is_url(path: str) -> bool:
    return path.startswith(("http://", "https://"))


def public_url(relative_path: str | None) -> str | None:
    if not relative_path:
        return None
    return relative_path if _is_url(relative_path) else f"/static/{relative_path}"


def store_bytes(data: bytes, pathname: str, content_type: str | None = None, overwrite: bool = False) -> str:
    """Save bytes under folder/name and return what goes in the DB (relative path or blob URL)."""
    if USE_BLOB:
        from vercel.blob import sync as blob
        result = blob.put_blob(pathname, data, access="public", content_type=content_type, allow_overwrite=overwrite)
        return result.url
    target = STATIC_DIR / pathname
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    return pathname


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

    return store_bytes(data, f"{folder}/{uuid.uuid4().hex}{extension}", content_type)


def delete_file(relative_path: str | None) -> None:
    if not relative_path:
        return
    if _is_url(relative_path):
        if USE_BLOB:
            from vercel.blob import sync as blob
            try:
                blob.delete_blob(relative_path)
            except Exception:
                pass  # a leftover file is not worth failing the request over
        return
    (STATIC_DIR / relative_path).unlink(missing_ok=True)
