"""
Utility functions for file handling and validation.
"""

import os
from werkzeug.utils import secure_filename
from PIL import Image


def allowed_file(filename, allowed_extensions):
    """Check if uploaded file has an allowed extension.
    
    Args:
        filename (str): Name of the uploaded file
        allowed_extensions (set): Set of allowed file extensions
    
    Returns:
        bool: True if file extension is allowed, False otherwise
    """
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in allowed_extensions


def save_uploaded_file(file, folder, prefix=""):
    """Save uploaded file to specified folder.
    
    Args:
        file: Flask file object from request.files
        folder (str): Destination folder path
        prefix (str): Optional prefix for filename
    
    Returns:
        tuple: (filename, filepath) - secure filename and full path
    """
    filename = secure_filename(file.filename)
    if prefix:
        filename = f"{prefix}{filename}"
    filepath = os.path.join(folder, filename)
    file.save(filepath)
    return filename, filepath


def get_image_info(image_path):
    """Get metadata information about an image.

    Args:
        image_path (str): Path to the image file

    Returns:
        dict: Dictionary containing image metadata (width, height, format, size_kb, capacity)
    """
    try:
        img = Image.open(image_path)
        file_size_kb = os.path.getsize(image_path) / 1024  # Convert to KB

        # Calculate maximum capacity in characters
        # 3 channels (RGB) per pixel, 1 bit per channel = 3 bits per pixel
        # Divide by 8 for bytes, but subtract 2 bytes for delimiter
        max_bits = img.width * img.height * 3
        capacity_chars = (max_bits - 16) // 8  # Subtract 16 bits for delimiter

        return {
            'width': img.width,
            'height': img.height,
            'format': img.format,
            'mode': img.mode,
            'size_kb': round(file_size_kb, 2),
            'capacity': max(0, capacity_chars)  # Ensure non-negative
        }
    except Exception as e:
        raise Exception(f"Error getting image info: {str(e)}")


def ensure_directories_exist(*directories):
    """Create directories if they don't exist.
    
    Args:
        *directories: Variable number of directory paths to create
    """
    for directory in directories:
        os.makedirs(directory, exist_ok=True)
