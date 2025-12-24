"""
Core steganography algorithms using LSB (Least Significant Bit) method.

This module contains the main algorithms for hiding and extracting messages
in images, as well as calculating PSNR (Peak Signal-to-Noise Ratio).
"""

from PIL import Image
import numpy as np
import math


def text_to_bits(text):
    """Convert text to binary string.
    
    Args:
        text (str): Text to convert to binary
    
    Returns:
        str: Binary string representation of the text
    """
    return ''.join(f'{byte:08b}' for byte in text.encode('utf-8'))


def bits_to_text(bits):
    """Convert binary string to text.
    
    Args:
        bits (str): Binary string to convert to text
    
    Returns:
        str: Text decoded from binary, empty string if decoding fails
    """
    result_bytes = []
    # Process every 8 bits to make 1 byte
    for i in range(0, len(bits), 8):
        if i + 8 <= len(bits):
            b = bits[i:i+8]
            if len(b) == 8:
                result_bytes.append(int(b, 2))
    try:
        return bytes(result_bytes).decode('utf-8', errors='ignore')
    except:
        return ""


def hide_message_in_image(cover_path, output_path, message):
    """Hide message in image using LSB method.
    
    Args:
        cover_path (str): Path to input cover image
        output_path (str): Path to output stego image
        message (str): Message to hide
    
    Returns:
        bool: True if message was successfully hidden
    
    Raises:
        ValueError: If message is too long for the image
        Exception: If any error occurs during the process
    """
    try:
        # Open and convert image to RGB format
        image = Image.open(cover_path)
        image = image.convert("RGB")
        pixels = image.load()
        
        # Convert message to binary and add delimiter (end marker)
        message_bits = text_to_bits(message) + "0000000000000000"
        
        bit_index = 0
        bits_length = len(message_bits)
        
        # Check if image is large enough to hold the message
        max_capacity = image.width * image.height * 3  # 3 RGB channels
        if bits_length > max_capacity:
            raise ValueError(f"Message is too long. Maximum {max_capacity//8} characters.")
        
        # Embed message bits into LSB of each RGB channel
        for y in range(image.height):
            for x in range(image.width):
                if bit_index >= bits_length:
                    break
                    
                r, g, b = pixels[x, y]

                # Embed bit in Red channel
                if bit_index < bits_length:
                    r = (r & 0xFE) | int(message_bits[bit_index])  # Change last bit
                    bit_index += 1

                # Embed bit in Green channel
                if bit_index < bits_length:
                    g = (g & 0xFE) | int(message_bits[bit_index])  # Change last bit
                    bit_index += 1

                # Embed bit in Blue channel
                if bit_index < bits_length:
                    b = (b & 0xFE) | int(message_bits[bit_index])  # Change last bit
                    bit_index += 1

                # Save modified pixel
                pixels[x, y] = (r, g, b)

            if bit_index >= bits_length:
                break

        # Save steganography result image
        image.save(output_path)

        return True

    except Exception as e:
        raise Exception(f"Error hiding message: {str(e)}")


def extract_message_from_image(stego_path):
    """Extract hidden message from image using LSB method.
    
    Args:
        stego_path (str): Path to stego image file
    
    Returns:
        str: Hidden message in the image, None if no message found
    
    Raises:
        Exception: If any error occurs during extraction
    """
    try:
        image = Image.open(stego_path).convert("RGB")
        pixels = image.load()
        
        extracted_bits = ""

        # Read LSB from each pixel
        for y in range(image.height):
            for x in range(image.width):
                r, g, b = pixels[x, y]

                # Extract last bit (LSB) from each RGB channel
                extracted_bits += str(r & 1)
                extracted_bits += str(g & 1)
                extracted_bits += str(b & 1)

                # Check if delimiter (end marker) is reached
                if extracted_bits.endswith("0000000000000000"):
                    pure_bits = extracted_bits[:-16]  # Remove delimiter
                    message = bits_to_text(pure_bits)
                    return message.strip() if message else None
        
        return None

    except Exception as e:
        raise Exception(f"Error extracting message: {str(e)}")


def calculate_psnr(cover_path, stego_path):
    """Calculate PSNR value between original and stego images.

    Args:
        cover_path (str): Path to original cover image
        stego_path (str): Path to steganography result image

    Returns:
        float: PSNR value in dB (decibels)

    Raises:
        ValueError: If image dimensions don't match
        Exception: If any error occurs during calculation
    """
    try:
        # Read and convert images to numpy arrays
        cover = np.array(Image.open(cover_path).convert("RGB"), dtype=np.float64)
        stego = np.array(Image.open(stego_path).convert("RGB"), dtype=np.float64)

        # Check if image dimensions match
        if cover.shape != stego.shape:
            raise ValueError("Cover image and stego image dimensions don't match.")

        # Calculate MSE (Mean Squared Error)
        mse = np.mean((cover - stego) ** 2)

        if mse == 0:
            return float('inf')  # Identical images, infinite PSNR

        # PSNR formula: 20 * log10(MAX / sqrt(MSE))
        max_pixel = 255.0  # Maximum pixel value for 8-bit images
        psnr = 20 * math.log10(max_pixel / math.sqrt(mse))
        return psnr

    except Exception as e:
        raise Exception(f"Error calculating PSNR: {str(e)}")


def create_difference_image(cover_path, stego_path, output_path):
    """Create a difference image showing the noise/error between cover and stego images.

    Args:
        cover_path (str): Path to original cover image
        stego_path (str): Path to steganography result image
        output_path (str): Path to save the difference image

    Returns:
        bool: True if difference image was created successfully

    Raises:
        ValueError: If image dimensions don't match
        Exception: If any error occurs during creation
    """
    try:
        # Read and convert images to numpy arrays
        cover = np.array(Image.open(cover_path).convert("RGB"), dtype=np.int16)
        stego = np.array(Image.open(stego_path).convert("RGB"), dtype=np.int16)

        # Check if image dimensions match
        if cover.shape != stego.shape:
            raise ValueError("Cover image and stego image dimensions don't match.")

        # Calculate absolute difference
        diff = np.abs(cover - stego)

        # Amplify small differences for better visibility
        # Scale the difference to make it more visible (multiply by factor)
        amplified_diff = np.clip(diff * 10, 0, 255).astype(np.uint8)

        # Create PIL image from the amplified difference
        diff_image = Image.fromarray(amplified_diff, mode='RGB')

        # Save the difference image
        diff_image.save(output_path)

        return True

    except Exception as e:
        raise Exception(f"Error creating difference image: {str(e)}")
