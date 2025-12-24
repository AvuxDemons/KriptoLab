/**
 * Steganography API client module.
 * Handles all communication with the Flask REST API for steganography features.
 */

import axios from 'axios';

const API_BASE = '/api';

// Type definitions
export interface ImageInfo {
    width: number;
    height: number;
    format: string;
    size_kb: number;
    capacity?: number;
}

export interface HideResult {
    stego_filename: string;
    diff_filename: string;
    original_filename: string;
    psnr: number;
    message_length: number;
    original_image: ImageInfo;
    stego_image: ImageInfo;
    diff_image: ImageInfo;
}

export interface ExtractResult {
    extracted_message: string | null;
    filename: string;
}

export interface PSNRResult {
    psnr: number;
    original_image: ImageInfo;
    stego_image: ImageInfo;
    original_filename: string;
    stego_filename: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    result: T;
}

/**
 * Hide a message in an image
 * @param imageFile - The cover image file
 * @param message - The message to hide
 * @returns API response with stego image info and PSNR
 */
export async function hideMessage(imageFile: File, message: string): Promise<ApiResponse<HideResult>> {
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('message', message);

    const response = await axios.post(`${API_BASE}/hide`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    return response.data;
}

/**
 * Extract a message from a stego image
 * @param imageFile - The stego image file  
 * @returns API response with extracted message
 */
export async function extractMessage(imageFile: File): Promise<ApiResponse<ExtractResult>> {
    const formData = new FormData();
    formData.append('image', imageFile);

    const response = await axios.post(`${API_BASE}/extract`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    return response.data;
}

/**
 * Calculate PSNR between two images
 * @param originalFile - The original cover image
 * @param stegoFile - The stego image
 * @returns API response with PSNR value and metadata
 */
export async function calculatePSNR(originalFile: File, stegoFile: File): Promise<ApiResponse<PSNRResult>> {
    const formData = new FormData();
    formData.append('original', originalFile);
    formData.append('stego', stegoFile);

    const response = await axios.post(`${API_BASE}/psnr`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    return response.data;
}

/**
 * Get URL for uploaded file
 * @param filename - The filename
 * @returns URL to access the file
 */
export function getUploadURL(filename: string): string {
    return `${API_BASE}/uploads/${filename}`;
}

/**
 * Get URL for result file
 * @param filename - The filename
 * @returns URL to access the file
 */
export function getResultURL(filename: string): string {
    return `${API_BASE}/results/${filename}`;
}

/**
 * Get download URL for result file
 * @param filename - The filename
 * @returns URL to download the file
 */
export function getDownloadURL(filename: string): string {
    return `${API_BASE}/download/${filename}`;
}
