"""Server-side JPEG validation (AD-8)."""

import base64
from pathlib import Path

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


def test_extended_xmp_alone_is_400() -> None:
    # Extended XMP (large XMP split over APP1 segments) has its own namespace.
    # A file with only that segment still carries XMP, GPS included.
    ext = b"http://ns.adobe.com/xmp/extension/\x00" + b"0" * 40 + b"<x:xmpmeta/>"
    error = reject(b64(jpeg(segment(0xE0, b"JFIF\x00"), segment(0xE1, ext))))
    assert (error.status_code, error.code) == (400, "IMAGE_HAS_METADATA")


def test_exif_with_a_nonzero_pad_byte_is_400() -> None:
    # The byte after "Exif\0" should be 0, but readers such as exiftool accept
    # any value there and still read the Exif data.
    error = reject(b64(jpeg(segment(0xE1, b"Exif\x00\xffMM\x00*"))))
    assert (error.status_code, error.code) == (400, "IMAGE_HAS_METADATA")


# exiftool (JPEG APP1 in lib/Image/ExifTool.pm) reads Exif behind up to four
# stray bytes and in any letter case, and XMP behind any header that starts
# with "http" or "XMP\0", or with no header when the packet is there.
@pytest.mark.parametrize(
    "payload",
    [
        b"EXIF\x00\x00MM\x00*",
        b"exif\x00\x00II*\x00",
        b"\x00\x00\x00\x00Exif\x00\x00MM\x00*",
        b"XMP\x00<x:xmpmeta/>",
        b"http://ns.adobe.com/xap/1.0/ <x:xmpmeta/>",
        b"<?xpacket begin=''?><x:xmpmeta/>",
        b"x<rdf:RDF><exif:GPSLatitude>59,55N</exif:GPSLatitude>",
    ],
)
def test_metadata_readers_accept_is_400(payload: bytes) -> None:
    error = reject(b64(jpeg(segment(0xE0, b"JFIF\x00"), segment(0xE1, payload))))
    assert (error.status_code, error.code) == (400, "IMAGE_HAS_METADATA")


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


# Parser edge cases (coverage 2026-12-16): metadata must not hide behind
# fill bytes, standalone markers or harmless segments before it.
EXIF = segment(0xE1, b"Exif\x00\x00" + b"\x00" * 8)


def test_exif_behind_fill_bytes_is_400() -> None:
    data = b"\xff\xd8" + b"\xff\xff\xff" + EXIF + segment(0xDA, b"\x00") + b"\xff\xd9"
    assert reject(b64(data)).code == "IMAGE_HAS_METADATA"


def test_exif_behind_a_standalone_marker_is_400() -> None:
    data = b"\xff\xd8" + b"\xff\xd0" + EXIF + segment(0xDA, b"\x00") + b"\xff\xd9"
    assert reject(b64(data)).code == "IMAGE_HAS_METADATA"


def test_exif_after_jfif_and_tables_is_400() -> None:
    data = jpeg(segment(0xE0, b"JFIF\x00\x01"), segment(0xDB, b"\x00" * 10), EXIF)
    assert reject(b64(data)).code == "IMAGE_HAS_METADATA"


def test_garbage_before_metadata_is_415_not_passed_on() -> None:
    # A lenient decoder could skip the garbage and read the Exif after it.
    data = jpeg(segment(0xE0, b"JFIF\x00\x01"), b"\x00\x00\x00\x00", EXIF)
    error = reject(b64(data))
    assert (error.status_code, error.code) == (415, "UNSUPPORTED_MEDIA_TYPE")


def test_a_length_below_two_is_415() -> None:
    data = b"\xff\xd8" + b"\xff\xe0\x00\x01" + EXIF + segment(0xDA, b"\x00")
    assert reject(b64(data)).status_code == 415


def test_no_scan_before_the_end_is_415() -> None:
    data = b"\xff\xd8" + segment(0xE0, b"JFIF\x00\x01") + b"\xff\xd9"
    assert reject(b64(data)).status_code == 415


def test_a_real_chrome_canvas_jpeg_passes() -> None:
    # Made by canvas.toBlob("image/jpeg", 0.8) in Chrome, as web does (AR16).
    path = Path(__file__).parent / "fixtures" / "chrome-canvas.jpg"
    data = path.read_bytes()
    assert validate_image(b64(data)) == data
