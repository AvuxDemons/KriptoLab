"""
Digital Signature package - Manual RSA implementation (Educational Purpose)

This package provides functions for RSA digital signature WITHOUT using
cryptographic libraries. All algorithms are implemented from scratch
so you can see how they work.

Components:
- Key Generation: Prime generation, modular arithmetic
- Signing: SHA-256 hashing + RSA encryption
- Verification: RSA decryption + hash comparison

Usage:
    from digital_signature import generate_rsa_keypair_pem, sign_message, verify_signature
    
    # Generate keys
    private_pem, public_pem = generate_rsa_keypair_pem(1024)
    
    # Sign
    signature = sign_message("Hello", private_pem)
    
    # Verify
    is_valid = verify_signature("Hello", signature, public_pem)
"""

from .rsa_core import (
    # Key generation
    generate_rsa_keypair,
    generate_rsa_keypair_pem,
    key_to_pem,
    pem_to_key,
    
    # Signing & Verification
    sign_message,
    verify_signature,
    hash_message,
    
    # Message formatting
    format_signed_message,
    parse_signed_message,
    
    # Utilities
    get_key_info,
    
    # Math functions (exported for educational purposes)
    gcd,
    extended_gcd,
    mod_inverse,
    power_mod,
    is_prime_miller_rabin,
    generate_prime,
)

# Alias for API compatibility
def generate_rsa_keypair_api(key_size=1024):
    """Wrapper for API - returns PEM strings."""
    return generate_rsa_keypair_pem(key_size)

__all__ = [
    'generate_rsa_keypair',
    'generate_rsa_keypair_pem',
    'generate_rsa_keypair_api',
    'sign_message',
    'verify_signature',
    'format_signed_message',
    'parse_signed_message',
    'get_key_info',
    'key_to_pem',
    'pem_to_key',
    'hash_message',
    # Math helpers
    'gcd',
    'extended_gcd', 
    'mod_inverse',
    'power_mod',
    'is_prime_miller_rabin',
    'generate_prime',
]
