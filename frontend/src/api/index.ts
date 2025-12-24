/**
 * KriptoLab API Client
 * Central export for all API modules.
 */

// Steganography API
export {
    hideMessage,
    extractMessage,
    calculatePSNR,
    getUploadURL,
    getResultURL,
    getDownloadURL,
} from './steganography';

export type {
    ImageInfo,
    HideResult,
    ExtractResult,
    PSNRResult,
    ApiResponse,
} from './steganography';

// Digital Signature API
export {
    generateKeyPair,
    signMessage,
    verifySignature,
    signAndHide,
    extractAndVerify,
    getKeyInfo,
} from './digital-signature';

export type {
    KeyPairResult,
    SignResult,
    VerifyResult,
    KeyInfo,
    SignAndHideResult,
    ExtractAndVerifyResult,
} from './digital-signature';

// Future API modules will be exported here:
// export * from './encryption';
// export * from './hashing';
