/**
 * Digital Signature API client module.
 * Handles all communication with the Flask REST API for digital signature features.
 */

import axios from 'axios';

const API_BASE = '/api';

// Type definitions
export interface KeyPairResult {
    private_key: string;
    public_key: string;
    key_size: number;
}

export interface SignResult {
    signature: string;
    message_length: number;
}

export interface VerifyResult {
    is_valid: boolean;
    message_length: number;
}

export interface KeyInfo {
    type: 'private' | 'public';
    size_bits: number;
    size_bytes: number;
    can_sign: boolean;
    can_verify: boolean;
}

export interface ImageInfo {
    width: number;
    height: number;
    format: string;
    size_kb: number;
}

export interface SignAndHideResult {
    stego_filename: string;
    original_filename: string;
    signature: string;
    psnr: number;
    message_length: number;
    signed_message_length: number;
    original_image: ImageInfo;
    stego_image: ImageInfo;
}

export interface ExtractAndVerifyResult {
    extracted_message: string | null;
    is_signed: boolean;
    signature: string | null;
    is_valid: boolean | null;
    filename: string;
    verification_error?: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    result: T;
}

/**
 * Generate RSA key pair
 * @param keySize - Key size in bits (2048 or 4096)
 * @returns API response with public and private keys
 */
export async function generateKeyPair(keySize: number = 2048): Promise<ApiResponse<KeyPairResult>> {
    const response = await axios.post(`${API_BASE}/signature/generate-keys`, {
        key_size: keySize
    });
    return response.data;
}

/**
 * Sign a message with RSA private key
 * @param message - Message to sign
 * @param privateKey - Private key in PEM format
 * @returns API response with base64 signature
 */
export async function signMessage(message: string, privateKey: string): Promise<ApiResponse<SignResult>> {
    const response = await axios.post(`${API_BASE}/signature/sign`, {
        message,
        private_key: privateKey
    });
    return response.data;
}

/**
 * Verify a signature with RSA public key
 * @param message - Original message
 * @param signature - Base64 encoded signature
 * @param publicKey - Public key in PEM format
 * @returns API response with verification result
 */
export async function verifySignature(
    message: string,
    signature: string,
    publicKey: string
): Promise<ApiResponse<VerifyResult>> {
    const response = await axios.post(`${API_BASE}/signature/verify`, {
        message,
        signature,
        public_key: publicKey
    });
    return response.data;
}

/**
 * Sign a message and hide it in an image
 * @param imageFile - Cover image file
 * @param message - Message to sign and hide
 * @param privateKey - Private key in PEM format
 * @returns API response with stego image info and signature
 */
export async function signAndHide(
    imageFile: File,
    message: string,
    privateKey: string
): Promise<ApiResponse<SignAndHideResult>> {
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('message', message);
    formData.append('private_key', privateKey);

    const response = await axios.post(`${API_BASE}/signature/sign-and-hide`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
}

/**
 * Extract message from stego image and verify signature
 * @param imageFile - Stego image file
 * @param publicKey - Public key in PEM format (optional)
 * @returns API response with extracted message and verification result
 */
export async function extractAndVerify(
    imageFile: File,
    publicKey?: string
): Promise<ApiResponse<ExtractAndVerifyResult>> {
    const formData = new FormData();
    formData.append('image', imageFile);
    if (publicKey) {
        formData.append('public_key', publicKey);
    }

    const response = await axios.post(`${API_BASE}/signature/extract-and-verify`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
}

/**
 * Get information about an RSA key
 * @param keyPem - RSA key in PEM format
 * @returns API response with key information
 */
export async function getKeyInfo(keyPem: string): Promise<ApiResponse<KeyInfo>> {
    const response = await axios.post(`${API_BASE}/signature/key-info`, {
        key: keyPem
    });
    return response.data;
}
