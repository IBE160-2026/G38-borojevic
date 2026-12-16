"""Server-side check of the one JPEG (AD-8, AR16, NFR4).

The bytes live in memory for the one adapter call and are never written or logged.
"""

import base64
import binascii
import re

from app.core.errors import ApiError, ErrorCode

MAX_IMAGE_BYTES = 8 * 1024 * 1024

_JPEG_MAGIC = b"\xff\xd8\xff"
# An APP1 payload is refused when a metadata reader would read it. These are
# the rules exiftool uses (JPEG APP1 in lib/Image/ExifTool.pm): Exif behind up
# to four stray bytes, in any letter case and with any pad byte; XMP behind any
# header that starts with "http" (the XMP and extended XMP namespaces, among
# others) or "XMP\0", or with no header when the packet itself is there.
_EXIF = re.compile(rb"^.{0,4}exif\x00", re.IGNORECASE | re.DOTALL)
_XMP_HEADER = re.compile(rb"^(?:http|XMP\x00)")
_XMP_PACKET = re.compile(rb"<(?:exif:|\?xpacket)")
_APP1 = 0xE1
# APP13 holds Photoshop resources with IPTC (caption, author, place); COM is free
# text. A canvas re-encode in web writes neither (#25).
_APP13 = 0xED
_COM = 0xFE
_SOS = 0xDA
_EOI = 0xD9
# Markers without a length field: TEM, RSTn.
_STANDALONE = {0x01, *range(0xD0, 0xD8)}


def _scan_header(data: bytes) -> str:
    """Walk the segments before the scan: "metadata", "clean" or "broken".

    "metadata": a segment holds Exif, XMP, IPTC or a comment. "broken": the
    header cannot be read to the start of the scan (garbage where a marker
    should be, a length below 2, an end before any scan). A lenient decoder
    may skip such garbage and still read metadata after it, so a header that
    cannot be read is refused, not passed on (fail closed). The canvas
    re-encode in web always writes a readable header.
    """
    pos = 2
    end = len(data)
    while pos + 4 <= end:
        if data[pos] != 0xFF:
            return "broken"
        marker = data[pos + 1]
        if marker == 0xFF:  # fill byte
            pos += 1
            continue
        if marker in _STANDALONE:
            pos += 2
            continue
        if marker == _SOS:
            return "clean"
        if marker == _EOI:
            return "broken"
        length = int.from_bytes(data[pos + 2 : pos + 4], "big")
        if length < 2:
            return "broken"
        if marker in (_APP13, _COM):
            return "metadata"
        if marker == _APP1:
            payload = data[pos + 4 : pos + 2 + length]
            if (
                _EXIF.match(payload)
                or _XMP_HEADER.match(payload)
                or _XMP_PACKET.search(payload)
            ):
                return "metadata"
        pos += 2 + length
    return "broken"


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
    header = _scan_header(data)
    if header == "broken":
        raise ApiError(
            415, ErrorCode.UNSUPPORTED_MEDIA_TYPE, "Bildet er ikke en gyldig JPEG."
        )
    if header == "metadata":
        raise ApiError(
            400,
            ErrorCode.IMAGE_HAS_METADATA,
            "Bildet har metadata (som Exif, XMP eller IPTC) og kan ikke brukes.",
        )
    return data
