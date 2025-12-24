"""
Configuration settings for KriptoLab - Cryptography Platform.
"""

import os

# Base directory
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Folder configuration
UPLOAD_FOLDER = os.path.join(BASE_DIR, '/storage/uploads')
RESULT_FOLDER = os.path.join(BASE_DIR, '/storage/results')

# File upload configuration
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg'}
MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max file size

# Flask configuration
SECRET_KEY = 'supersecretkey123'  # Change this in production
DEBUG = True
HOST = '127.0.0.1'
PORT = 5001

# CORS configuration
CORS_ORIGINS = [
    'http://localhost:5173',  # Vite default port
    'http://localhost:3000',  # Alternative React port
    'http://127.0.0.1:5173',
    'http://127.0.0.1:3000'
]
