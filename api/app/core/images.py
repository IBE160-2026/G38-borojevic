"""Server-side check of the one JPEG (AD-8, AR16, NFR4).

The bytes live in memory for the one adapter call and are never written or logged.
"""

import base64
import binascii

from app.core.errors import ApiError, ErrorCode

MAX_IMAGE_BYTES = 8 * 1024 * 1024

_JPEG_MAGIC = b"\xff\xd8\xff"
_EXIF = b"Exif\x00\x00"
_XMP = b"http://ns.adobe.com/xap/1.0/\x00"
_APP1 = 0xE1
# APP13 holds Photoshop resources with IPTC (caption, author, place); COM is free
# text. A canvas re-encode in web writes neither (#25).
_APP13 = 0xED
_COM = 0xFE
_SOS = 0xDA
_EOI = 0xD9
# Markers without a length field: TEM, RSTn.
_STANDALONE = {0x01, *range(0xD0, 0xD8)}


def _has_metadata(data: bytes) -> bool:
    """True when a segment before the scan holds Exif, XMP, IPTC or a comment."""
    pos = 2
    end = len(data)
    while pos + 4 <= end:
        if data[pos] != 0xFF:
            return False
        marker = data[pos + 1]
        if marker == 0xFF:  # fill byte
            pos += 1
            continue
        if marker in _STANDALONE:
            pos += 2
            continue
        if marker in (_SOS, _EOI):
            return False
        length = int.from_bytes(data[pos + 2 : pos + 4], "big")
        if length < 2:
            return False
        if marker in (_APP13, _COM):
            return True
        if marker == _APP1:
            payload = data[pos + 4 : pos + 2 + length]
            if payload.startswith((_EXIF, _XMP)):
                return True
        pos += 2 + length
    return False


def validate_image(data_base64: str) -> bytes:
    """Decode and check one image; returns the JPEG bytes or raises ApiError."""
    # Reject on the encoded size first, so a huge body is never decoded.
    if len(data_base64) > (MAX_IMAGE_BYTES // 3 + 1) * 4:
        raise ApiError(413, ErrorCode.PAYLOAD_TOO_LARGE, "Bildet er for stort.")
    try:
        data = base64.b64decode(data_base64, validate=True)
    except (binascii.Error, ValueError):
        raise ApiError(
            422, ErrorCode.VALIDATION_FAILED, "Bildet er ikke gyldig base64."
        ) from None
    if len(data) > MAX_IMAGE_BYTES:
        raise ApiError(413, ErrorCode.PAYLOAD_TOO_LARGE, "Bildet er for stort.")
    if not data.startswith(_JPEG_MAGIC):
        raise ApiError(415, ErrorCode.UNSUPPORTED_MEDIA_TYPE, "Bildet må være en JPEG.")
    if _has_metadata(data):
        raise ApiError(
            400,
            ErrorCode.IMAGE_HAS_METADATA,
            "Bildet har metadata (som Exif, XMP eller IPTC) og kan ikke brukes.",
        )
    return data
