"""
Steganography package - LSB steganography implementation.

This package provides functions for hiding and extracting messages in images
using the Least Significant Bit (LSB) method, as well as calculating PSNR.
"""

from .core import (
    text_to_bits,
    bits_to_text,
    hide_message_in_image,
    extract_message_from_image,
    calculate_psnr,
    create_difference_image
)

from .utils import (
    allowed_file,
    save_uploaded_file,
    get_image_info,
    ensure_directories_exist
)

__all__ = [
    # Core functions
    'text_to_bits',
    'bits_to_text',
    'hide_message_in_image',
    'extract_message_from_image',
    'calculate_psnr',
    'create_difference_image',

    # Utility functions
    'allowed_file',
    'save_uploaded_file',
    'get_image_info',
    'ensure_directories_exist'
]
