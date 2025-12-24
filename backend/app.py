"""
Flask REST API for KriptoLab - Cryptography Platform.

This API provides endpoints for various cryptography features including:
- Steganography: hiding and extracting messages in images
- Digital Signatures: RSA key generation, signing, and verification
- PSNR calculation for image quality analysis
"""

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
from werkzeug.utils import secure_filename

# Import from modularized steganography package
from steganography import (
    hide_message_in_image,
    extract_message_from_image,
    calculate_psnr,
    create_difference_image,
    allowed_file,
    save_uploaded_file,
    get_image_info,
    ensure_directories_exist
)

# Import from digital signature package (Manual RSA Implementation)
from digital_signature import (
    generate_rsa_keypair_pem,  # Returns PEM format keys
    sign_message,
    verify_signature,
    format_signed_message,
    parse_signed_message,
    get_key_info
)

# Import configuration
import config

# Initialize Flask app
app = Flask(__name__)
app.secret_key = config.SECRET_KEY
app.config['MAX_CONTENT_LENGTH'] = config.MAX_CONTENT_LENGTH

# Enable CORS for React frontend
CORS(app, origins=config.CORS_ORIGINS)

# Ensure required directories exist
ensure_directories_exist(config.UPLOAD_FOLDER, config.RESULT_FOLDER)


@app.route('/', methods=['GET'])
def index():
    return "KriptoLab API is running"

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({'status': 'healthy', 'message': 'KriptoLab API is running'}), 200


@app.route('/api/hide', methods=['POST'])
def api_hide_message():
    """API endpoint to hide message in image.
    
    Expected form data:
        - image: Image file (PNG/JPG/JPEG)
        - message: Text message to hide
    
    Returns:
        JSON with result filename, PSNR value, and metadata
    """
    try:
        # Validate image file
        if 'image' not in request.files:
            return jsonify({'error': 'No image file provided'}), 400
        
        file = request.files['image']
        message = request.form.get('message', '').strip()
        
        if file.filename == '':
            return jsonify({'error': 'No image file selected'}), 400
        
        if not message:
            return jsonify({'error': 'Message cannot be empty'}), 400
        
        if not allowed_file(file.filename, config.ALLOWED_EXTENSIONS):
            return jsonify({'error': 'File format not supported. Use PNG, JPG, or JPEG'}), 400
        
        # Save uploaded file
        filename = secure_filename(file.filename)
        filepath = os.path.join(config.UPLOAD_FOLDER, filename)
        file.save(filepath)
        
        # Generate output filename - always use PNG for steganography
        name, ext = os.path.splitext(filename)
        output_filename = f"{name}_stego.png"
        output_filepath = os.path.join(config.RESULT_FOLDER, output_filename)
        
        # Hide message in image
        hide_message_in_image(filepath, output_filepath, message)

        # Calculate PSNR
        psnr_value = calculate_psnr(filepath, output_filepath)

        # Create difference image (noise visualization)
        diff_filename = f"{name}_diff.png"
        diff_filepath = os.path.join(config.RESULT_FOLDER, diff_filename)
        create_difference_image(filepath, output_filepath, diff_filepath)

        # Get image info
        original_info = get_image_info(filepath)
        stego_info = get_image_info(output_filepath)
        diff_info = get_image_info(diff_filepath)

        return jsonify({
            'success': True,
            'message': 'Message successfully hidden',
            'result': {
                'stego_filename': output_filename,
                'diff_filename': diff_filename,
                'original_filename': filename,
                'psnr': round(psnr_value, 2),
                'message_length': len(message),
                'original_image': original_info,
                'stego_image': stego_info,
                'diff_image': diff_info
            }
        }), 200
    
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': f'An error occurred: {str(e)}'}), 500


@app.route('/api/extract', methods=['POST'])
def api_extract_message():
    """API endpoint to extract message from stego image.
    
    Expected form data:
        - image: Stego image file (PNG/JPG/JPEG)
    
    Returns:
        JSON with extracted message
    """
    try:
        # Validate image file
        if 'image' not in request.files:
            return jsonify({'error': 'No image file provided'}), 400
        
        file = request.files['image']
        
        if file.filename == '':
            return jsonify({'error': 'No image file selected'}), 400
        
        if not allowed_file(file.filename, config.ALLOWED_EXTENSIONS):
            return jsonify({'error': 'File format not supported. Use PNG, JPG, or JPEG'}), 400
        
        # Save uploaded file
        filename = secure_filename(file.filename)
        filepath = os.path.join(config.UPLOAD_FOLDER, filename)
        file.save(filepath)
        
        # Extract message from image
        extracted_message = extract_message_from_image(filepath)
        
        if extracted_message and extracted_message.strip():
            return jsonify({
                'success': True,
                'message': 'Message successfully extracted',
                'result': {
                    'extracted_message': extracted_message,
                    'filename': filename
                }
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'No hidden message found in image or message is corrupted',
                'result': {
                    'extracted_message': None,
                    'filename': filename
                }
            }), 200
    
    except Exception as e:
        return jsonify({'error': f'An error occurred: {str(e)}'}), 500


@app.route('/api/psnr', methods=['POST'])
def api_calculate_psnr():
    """API endpoint to calculate PSNR between two images.
    
    Expected form data:
        - original: Original cover image file
        - stego: Stego image file
    
    Returns:
        JSON with PSNR value and image metadata
    """
    try:
        # Validate both image files
        if 'original' not in request.files or 'stego' not in request.files:
            return jsonify({'error': 'Both original and stego images must be provided'}), 400
        
        original_file = request.files['original']
        stego_file = request.files['stego']
        
        if original_file.filename == '' or stego_file.filename == '':
            return jsonify({'error': 'Both image files must be selected'}), 400
        
        if not (allowed_file(original_file.filename, config.ALLOWED_EXTENSIONS) and 
                allowed_file(stego_file.filename, config.ALLOWED_EXTENSIONS)):
            return jsonify({'error': 'File format not supported. Use PNG, JPG, or JPEG'}), 400
        
        # Save uploaded files
        original_filename = secure_filename(original_file.filename)
        stego_filename = secure_filename(stego_file.filename)
        
        original_filepath = os.path.join(config.UPLOAD_FOLDER, f"original_{original_filename}")
        stego_filepath = os.path.join(config.UPLOAD_FOLDER, f"stego_{stego_filename}")
        
        original_file.save(original_filepath)
        stego_file.save(stego_filepath)
        
        # Calculate PSNR
        psnr_value = calculate_psnr(original_filepath, stego_filepath)
        
        # Get image info
        original_info = get_image_info(original_filepath)
        stego_info = get_image_info(stego_filepath)
        
        return jsonify({
            'success': True,
            'message': 'PSNR successfully calculated',
            'result': {
                'psnr': round(psnr_value, 2),
                'original_image': original_info,
                'stego_image': stego_info,
                'original_filename': original_filename,
                'stego_filename': stego_filename
            }
        }), 200
    
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': f'An error occurred: {str(e)}'}), 500


@app.route('/api/uploads/<filename>', methods=['GET'])
def serve_upload(filename):
    """Serve uploaded files."""
    try:
        return send_from_directory(config.UPLOAD_FOLDER, filename)
    except FileNotFoundError:
        return jsonify({'error': 'File not found'}), 404


@app.route('/api/results/<filename>', methods=['GET'])
def serve_result(filename):
    """Serve result files."""
    try:
        return send_from_directory(config.RESULT_FOLDER, filename)
    except FileNotFoundError:
        return jsonify({'error': 'File not found'}), 404


@app.route('/api/download/<filename>', methods=['GET'])
def download_result(filename):
    """Download result files."""
    try:
        return send_from_directory(
            config.RESULT_FOLDER,
            filename,
            as_attachment=True,
            download_name=filename
        )
    except FileNotFoundError:
        return jsonify({'error': 'File not found'}), 404


# ============================================================
# DIGITAL SIGNATURE API ENDPOINTS
# ============================================================

@app.route('/api/signature/generate-keys', methods=['POST'])
def api_generate_keys():
    """Generate RSA key pair using MANUAL implementation.
    
    Expected JSON data:
        - key_size: Key size in bits (1024 for demo, 2048 optional)
    
    Returns:
        JSON with public and private keys in PEM format
    
    Note: Using 1024-bit for demo speed. Real applications should use 2048+.
    The manual implementation shows all algorithm steps in console.
    """
    try:
        data = request.get_json() or {}
        key_size = data.get('key_size', 1024)
        
        # For manual implementation, limit to reasonable sizes for demo
        if key_size not in [512, 1024, 2048]:
            key_size = 1024  # Default to 1024 for balance of speed/security
        
        print(f"\n{'='*60}")
        print(f"[API] Generating {key_size}-bit RSA key pair (Manual Implementation)")
        print(f"{'='*60}")
        
        private_key, public_key = generate_rsa_keypair_pem(key_size)
        
        return jsonify({
            'success': True,
            'message': f'RSA {key_size}-bit key pair generated successfully (Manual Implementation)',
            'result': {
                'private_key': private_key,
                'public_key': public_key,
                'key_size': key_size,
                'algorithm': 'RSA-PKCS1-SHA256 (Manual Implementation)'
            }
        }), 200
    
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': f'An error occurred: {str(e)}'}), 500


@app.route('/api/signature/sign', methods=['POST'])
def api_sign_message():
    """Sign a message with RSA private key.
    
    Expected JSON data:
        - message: Message to sign
        - private_key: Private key in PEM format
    
    Returns:
        JSON with signature (base64 encoded)
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        message = data.get('message', '').strip()
        private_key = data.get('private_key', '').strip()
        
        if not message:
            return jsonify({'error': 'Message cannot be empty'}), 400
        
        if not private_key:
            return jsonify({'error': 'Private key is required'}), 400
        
        signature = sign_message(message, private_key)
        
        return jsonify({
            'success': True,
            'message': 'Message signed successfully',
            'result': {
                'signature': signature,
                'message_length': len(message)
            }
        }), 200
    
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': f'An error occurred: {str(e)}'}), 500


@app.route('/api/signature/verify', methods=['POST'])
def api_verify_signature():
    """Verify a signature with RSA public key.
    
    Expected JSON data:
        - message: Original message
        - signature: Base64 encoded signature
        - public_key: Public key in PEM format
    
    Returns:
        JSON with verification result
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        message = data.get('message', '').strip()
        signature = data.get('signature', '').strip()
        public_key = data.get('public_key', '').strip()
        
        if not message:
            return jsonify({'error': 'Message cannot be empty'}), 400
        
        if not signature:
            return jsonify({'error': 'Signature is required'}), 400
        
        if not public_key:
            return jsonify({'error': 'Public key is required'}), 400
        
        is_valid = verify_signature(message, signature, public_key)
        
        return jsonify({
            'success': True,
            'message': 'Signature verified' if is_valid else 'Signature verification failed',
            'result': {
                'is_valid': is_valid,
                'message_length': len(message)
            }
        }), 200
    
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': f'An error occurred: {str(e)}'}), 500


@app.route('/api/signature/sign-and-hide', methods=['POST'])
def api_sign_and_hide():
    """Sign a message and hide it in an image.
    
    Expected form data:
        - image: Cover image file (PNG/JPG/JPEG)
        - message: Message to sign and hide
        - private_key: Private key in PEM format
    
    Returns:
        JSON with stego image info, signature, and PSNR
    """
    try:
        # Validate image file
        if 'image' not in request.files:
            return jsonify({'error': 'No image file provided'}), 400
        
        file = request.files['image']
        message = request.form.get('message', '').strip()
        private_key = request.form.get('private_key', '').strip()
        
        if file.filename == '':
            return jsonify({'error': 'No image file selected'}), 400
        
        if not message:
            return jsonify({'error': 'Message cannot be empty'}), 400
        
        if not private_key:
            return jsonify({'error': 'Private key is required'}), 400
        
        if not allowed_file(file.filename, config.ALLOWED_EXTENSIONS):
            return jsonify({'error': 'File format not supported. Use PNG, JPG, or JPEG'}), 400
        
        # Sign the message
        signature = sign_message(message, private_key)
        
        # Format signed message
        signed_message = format_signed_message(message, signature)
        
        # Save uploaded file
        filename = secure_filename(file.filename)
        filepath = os.path.join(config.UPLOAD_FOLDER, filename)
        file.save(filepath)
        
        # Generate output filename
        name, ext = os.path.splitext(filename)
        output_filename = f"{name}_signed_stego.png"
        output_filepath = os.path.join(config.RESULT_FOLDER, output_filename)
        
        # Hide signed message in image
        hide_message_in_image(filepath, output_filepath, signed_message)
        
        # Calculate PSNR
        psnr_value = calculate_psnr(filepath, output_filepath)
        
        # Get image info
        original_info = get_image_info(filepath)
        stego_info = get_image_info(output_filepath)
        
        return jsonify({
            'success': True,
            'message': 'Message signed and hidden successfully',
            'result': {
                'stego_filename': output_filename,
                'original_filename': filename,
                'signature': signature,
                'psnr': round(psnr_value, 2),
                'message_length': len(message),
                'signed_message_length': len(signed_message),
                'original_image': original_info,
                'stego_image': stego_info
            }
        }), 200
    
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': f'An error occurred: {str(e)}'}), 500


@app.route('/api/signature/extract-and-verify', methods=['POST'])
def api_extract_and_verify():
    """Extract message from stego image and verify signature.
    
    Expected form data:
        - image: Stego image file (PNG/JPG/JPEG)
        - public_key: Public key in PEM format (optional if just extracting)
    
    Returns:
        JSON with extracted message and verification result
    """
    try:
        # Validate image file
        if 'image' not in request.files:
            return jsonify({'error': 'No image file provided'}), 400
        
        file = request.files['image']
        public_key = request.form.get('public_key', '').strip()
        
        if file.filename == '':
            return jsonify({'error': 'No image file selected'}), 400
        
        if not allowed_file(file.filename, config.ALLOWED_EXTENSIONS):
            return jsonify({'error': 'File format not supported. Use PNG, JPG, or JPEG'}), 400
        
        # Save uploaded file
        filename = secure_filename(file.filename)
        filepath = os.path.join(config.UPLOAD_FOLDER, filename)
        file.save(filepath)
        
        # Extract message from image
        extracted_raw = extract_message_from_image(filepath)
        
        if not extracted_raw or not extracted_raw.strip():
            return jsonify({
                'success': False,
                'message': 'No hidden message found in image',
                'result': {
                    'extracted_message': None,
                    'is_signed': False,
                    'is_valid': None,
                    'filename': filename
                }
            }), 200
        
        # Parse the message to check if it's signed
        is_signed, signature, original_message = parse_signed_message(extracted_raw)
        
        result = {
            'extracted_message': original_message,
            'is_signed': is_signed,
            'signature': signature,
            'is_valid': None,
            'filename': filename
        }
        
        # If signed and public key provided, verify
        if is_signed and public_key:
            try:
                is_valid = verify_signature(original_message, signature, public_key)
                result['is_valid'] = is_valid
            except Exception as e:
                result['verification_error'] = str(e)
        
        return jsonify({
            'success': True,
            'message': 'Message extracted successfully',
            'result': result
        }), 200
    
    except Exception as e:
        return jsonify({'error': f'An error occurred: {str(e)}'}), 500


@app.route('/api/signature/key-info', methods=['POST'])
def api_key_info():
    """Get information about an RSA key.
    
    Expected JSON data:
        - key: RSA key in PEM format (public or private)
    
    Returns:
        JSON with key information
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        key_pem = data.get('key', '').strip()
        
        if not key_pem:
            return jsonify({'error': 'Key is required'}), 400
        
        key_info = get_key_info(key_pem)
        
        return jsonify({
            'success': True,
            'message': 'Key information retrieved',
            'result': key_info
        }), 200
    
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': f'An error occurred: {str(e)}'}), 500


if __name__ == '__main__':
    app.run(debug=config.DEBUG, host=config.HOST, port=config.PORT)
