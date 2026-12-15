"""Server-side JPEG validation (AD-8)."""

import base64

import pytest

from app.core.errors import ApiError
from app.core.images import MAX_IMAGE_BYTES, validate_image


def segment(marker: int, payload: bytes) -> bytes:
    return bytes([0xFF, marker]) + (len(payload) + 2).to_bytes(2, "big") + payload


def jpeg(*segments: bytes, tail: bytes = b"") -> bytes:
    scan = segment(0xDA, b"\x00") + b"\x01\x02" + b"\xff\xd9"
    return b"\xff\xd8" + b"".join(segments) + scan + tail


def b64(data: bytes) -> str:
    return base64.b64encode(data).decode()


def reject(data: str) -> ApiError:
    with pytest.raises(ApiError) as caught:
        validate_image(data)
    return caught.value


def test_clean_jpeg_passes_and_returns_bytes() -> None:
    data = jpeg(segment(0xE0, b"JFIF\x00\x01"), segment(0xDB, b"\x00" * 10))
    assert validate_image(b64(data)) == data


def test_non_jpeg_is_415() -> None:
    error = reject(b64(b"\x89PNG\r\n\x1a\n" + b"\x00" * 20))
    assert (error.status_code, error.code) == (415, "UNSUPPORTED_MEDIA_TYPE")


def test_empty_bytes_is_415() -> None:
    assert reject("").status_code == 415


def test_exif_is_400() -> None:
    error = reject(b64(jpeg(segment(0xE1, b"Exif\x00\x00II*\x00"))))
    assert (error.status_code, error.code) == (400, "IMAGE_HAS_METADATA")


def test_xmp_is_400() -> None:
    xmp = b"http://ns.adobe.com/xap/1.0/\x00<x:xmpmeta/>"
    error = reject(b64(jpeg(segment(0xE0, b"JFIF\x00"), segment(0xE1, xmp))))
    assert error.code == "IMAGE_HAS_METADATA"


def test_iptc_is_400() -> None:
    iptc = b"Photoshop 3.0\x008BIM\x04\x04\x00\x00"
    error = reject(b64(jpeg(segment(0xE0, b"JFIF\x00"), segment(0xED, iptc))))
    assert (error.status_code, error.code) == (400, "IMAGE_HAS_METADATA")


def test_comment_is_400() -> None:
    error = reject(b64(jpeg(segment(0xFE, b"Kamera 1234, Hageveien 3"))))
    assert error.code == "IMAGE_HAS_METADATA"


def test_jfif_and_tables_are_allowed() -> None:
    data = jpeg(segment(0xE0, b"JFIF\x00"), segment(0xDB, b"\x00" * 65))
    assert validate_image(b64(data)) == data


def test_other_app1_payload_is_allowed() -> None:
    data = jpeg(segment(0xE1, b"Other\x00data"))
    assert validate_image(b64(data)) == data


def test_metadata_after_the_scan_is_not_scanned() -> None:
    data = jpeg(tail=segment(0xE1, b"Exif\x00\x00"))
    assert validate_image(b64(data)) == data


def test_over_8_mb_is_413() -> None:
    data = jpeg(segment(0xFE, b"x" * 10), tail=b"\x00" * MAX_IMAGE_BYTES)
    error = reject(b64(data))
    assert (error.status_code, error.code) == (413, "PAYLOAD_TOO_LARGE")


def test_exactly_8_mb_passes() -> None:
    pad = MAX_IMAGE_BYTES - len(jpeg())
    data = jpeg(tail=b"\x00" * pad)
    assert len(data) == MAX_IMAGE_BYTES
    assert validate_image(b64(data)) == data


def test_bad_base64_is_422() -> None:
    error = reject("this is not base64!!")
    assert (error.status_code, error.code) == (422, "VALIDATION_FAILED")
