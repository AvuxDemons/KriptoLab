"""
RSA Digital Signature - Manual Implementation (Educational Purpose)

This module implements RSA digital signature algorithm from scratch
WITHOUT using cryptographic libraries, so you can see how it works.

Algorithm Overview:
==================

1. KEY GENERATION:
   - Generate two large prime numbers: p and q
   - Calculate modulus: n = p × q
   - Calculate Euler's totient: φ(n) = (p-1) × (q-1)
   - Choose public exponent: e = 65537 (commonly used)
   - Calculate private exponent: d = e⁻¹ mod φ(n) (modular inverse)
   - Public Key: (e, n)
   - Private Key: (d, n)

2. SIGNING:
   - Hash the message using SHA-256: h = hash(message)
   - Convert hash to integer: m = int(h)
   - Calculate signature: s = m^d mod n (modular exponentiation)

3. VERIFICATION:
   - Hash the original message: h = hash(message)
   - Convert hash to integer: m = int(h)
   - Recover hash from signature: m' = s^e mod n
   - Compare: if m == m' then signature is VALID

Mathematical Foundation:
========================
- Based on the difficulty of factoring large numbers
- RSA works because: (m^d)^e ≡ m (mod n)
- This is derived from Euler's theorem: m^φ(n) ≡ 1 (mod n)
"""

import random
import hashlib
import base64
import json


# =============================================================================
# MATHEMATICAL HELPER FUNCTIONS
# =============================================================================

def gcd(a, b):
    """
    Greatest Common Divisor using Euclidean Algorithm.
    
    Algorithm:
    - gcd(a, b) = gcd(b, a mod b)
    - Base case: gcd(a, 0) = a
    
    Example: gcd(48, 18)
    48 = 18 × 2 + 12
    18 = 12 × 1 + 6
    12 = 6 × 2 + 0
    Result: 6
    """
    while b:
        a, b = b, a % b
    return a


def extended_gcd(a, b):
    """
    Extended Euclidean Algorithm.
    
    Returns (gcd, x, y) such that: a*x + b*y = gcd(a, b)
    
    This is used to find modular inverse:
    If gcd(a, m) = 1, then x is the modular inverse of a mod m
    
    Example: Find inverse of 3 mod 11
    3*x ≡ 1 (mod 11)
    extended_gcd(3, 11) returns (1, 4, -1)
    So 3 * 4 = 12 ≡ 1 (mod 11) ✓
    """
    if a == 0:
        return b, 0, 1
    
    gcd_val, x1, y1 = extended_gcd(b % a, a)
    
    # Update x and y using results of recursive call
    x = y1 - (b // a) * x1
    y = x1
    
    return gcd_val, x, y


def mod_inverse(a, m):
    """
    Calculate modular multiplicative inverse.
    
    Find x such that: a * x ≡ 1 (mod m)
    
    Uses Extended Euclidean Algorithm.
    Inverse exists only if gcd(a, m) = 1
    
    Example: mod_inverse(3, 11) = 4
    Because: 3 × 4 = 12 = 11 + 1 ≡ 1 (mod 11)
    """
    gcd_val, x, _ = extended_gcd(a % m, m)
    
    if gcd_val != 1:
        raise ValueError(f"Modular inverse does not exist (gcd = {gcd_val})")
    
    return (x % m + m) % m


def power_mod(base, exponent, modulus):
    """
    Fast Modular Exponentiation (Square-and-Multiply).
    
    Calculate: base^exponent mod modulus
    
    Without this optimization, RSA would be impossibly slow.
    
    Algorithm (Right-to-Left Binary Method):
    1. Convert exponent to binary
    2. For each bit:
       - Square the result
       - If bit is 1, multiply by base
    
    Example: 3^13 mod 7
    13 in binary: 1101
    
    Step | Bit | result | Operation
    -----|-----|--------|----------
    Init |     | 1      |
    1    | 1   | 3      | result = 1 * 3 = 3
    2    | 0   | 2      | result = 3² = 9 ≡ 2 (mod 7)
    3    | 1   | 5      | result = 2² * 3 = 12 ≡ 5 (mod 7)
    4    | 1   | 3      | result = 5² * 3 = 78 ≡ 3 (mod 7)
    
    Answer: 3
    """
    result = 1
    base = base % modulus
    
    while exponent > 0:
        # If exponent is odd, multiply result with base
        if exponent & 1:  # Same as exponent % 2 == 1
            result = (result * base) % modulus
        
        # exponent = exponent // 2
        exponent >>= 1
        
        # base = base²
        base = (base * base) % modulus
    
    return result


def is_prime_miller_rabin(n, k=10):
    """
    Miller-Rabin Primality Test.
    
    Probabilistic test to check if n is prime.
    k iterations give probability of error = (1/4)^k
    
    Algorithm:
    1. Write n-1 as 2^r × d (factor out 2s)
    2. For k iterations:
       a. Pick random a in [2, n-2]
       b. Compute x = a^d mod n
       c. If x = 1 or x = n-1, probably prime
       d. Otherwise, square x up to r-1 times
       e. If never get n-1, composite
    
    Mathematical basis:
    - By Fermat's Little Theorem: a^(n-1) ≡ 1 (mod n) if n is prime
    - Miller-Rabin strengthens this by checking intermediate values
    """
    if n < 2:
        return False
    if n == 2 or n == 3:
        return True
    if n % 2 == 0:
        return False
    
    # Write n-1 as 2^r × d
    r, d = 0, n - 1
    while d % 2 == 0:
        r += 1
        d //= 2
    
    # Witness loop
    for _ in range(k):
        a = random.randrange(2, n - 1)
        x = power_mod(a, d, n)
        
        if x == 1 or x == n - 1:
            continue
        
        for _ in range(r - 1):
            x = power_mod(x, 2, n)
            if x == n - 1:
                break
        else:
            return False  # Composite
    
    return True  # Probably prime


def generate_prime(bits):
    """
    Generate a random prime number with specified bit length.
    
    Algorithm:
    1. Generate random odd number of desired bit length
    2. Test primality with Miller-Rabin
    3. If not prime, increment by 2 and retry
    
    Note: For educational purposes, we use smaller primes.
    Real RSA uses 1024+ bit primes.
    """
    while True:
        # Generate random number with correct bit length
        # Set highest bit to ensure correct bit length
        # Set lowest bit to ensure odd number
        n = random.getrandbits(bits)
        n |= (1 << bits - 1) | 1  # Set MSB and LSB
        
        if is_prime_miller_rabin(n):
            return n


# =============================================================================
# RSA KEY GENERATION
# =============================================================================

def generate_rsa_keypair(key_size=1024):
    """
    Generate RSA public/private key pair.
    
    Steps:
    1. Generate two large primes p and q (each key_size/2 bits)
    2. Calculate n = p × q (modulus)
    3. Calculate φ(n) = (p-1)(q-1) (Euler's totient)
    4. Choose e = 65537 (public exponent, commonly used)
    5. Calculate d = e⁻¹ mod φ(n) (private exponent)
    
    Args:
        key_size: Total key size in bits (default 1024 for demo)
    
    Returns:
        tuple: (private_key_dict, public_key_dict)
    
    Security Note:
    - 1024 bits is for educational demo only
    - Real applications should use 2048+ bits
    """
    print(f"[RSA] Generating {key_size}-bit key pair...")
    
    # Step 1: Generate two distinct primes
    prime_bits = key_size // 2
    print(f"[RSA] Step 1: Generating two {prime_bits}-bit primes...")
    
    p = generate_prime(prime_bits)
    q = generate_prime(prime_bits)
    
    # Ensure p ≠ q
    while p == q:
        q = generate_prime(prime_bits)
    
    print(f"[RSA] Prime p: {p}")
    print(f"[RSA] Prime q: {q}")
    
    # Step 2: Calculate n = p × q
    n = p * q
    print(f"[RSA] Step 2: n = p × q = {n}")
    print(f"[RSA] Actual key size: {n.bit_length()} bits")
    
    # Step 3: Calculate Euler's totient φ(n) = (p-1)(q-1)
    phi_n = (p - 1) * (q - 1)
    print(f"[RSA] Step 3: φ(n) = (p-1)(q-1) = {phi_n}")
    
    # Step 4: Choose public exponent e
    # e = 65537 is standard (2^16 + 1, efficient and secure)
    e = 65537
    
    # Verify gcd(e, φ(n)) = 1
    if gcd(e, phi_n) != 1:
        raise ValueError("e and φ(n) are not coprime!")
    
    print(f"[RSA] Step 4: e = {e} (public exponent)")
    
    # Step 5: Calculate private exponent d = e⁻¹ mod φ(n)
    d = mod_inverse(e, phi_n)
    print(f"[RSA] Step 5: d = e⁻¹ mod φ(n) = {d}")
    
    # Verify: e × d ≡ 1 (mod φ(n))
    verification = (e * d) % phi_n
    print(f"[RSA] Verification: e × d mod φ(n) = {verification} (should be 1)")
    
    # Create key dictionaries
    public_key = {
        'e': e,
        'n': n,
        'key_size': n.bit_length()
    }
    
    private_key = {
        'd': d,
        'n': n,
        'p': p,
        'q': q,
        'e': e,
        'phi_n': phi_n,
        'key_size': n.bit_length()
    }
    
    print(f"[RSA] Key generation complete!")
    
    return private_key, public_key


def key_to_pem(key_dict, key_type):
    """
    Convert key dictionary to PEM-like format for easy storage/transfer.
    
    Format:
    -----BEGIN RSA PUBLIC/PRIVATE KEY-----
    <base64 encoded JSON>
    -----END RSA PUBLIC/PRIVATE KEY-----
    """
    key_json = json.dumps(key_dict)
    key_b64 = base64.b64encode(key_json.encode()).decode()
    
    # Split into 64-char lines for readability
    lines = [key_b64[i:i+64] for i in range(0, len(key_b64), 64)]
    
    if key_type == 'public':
        header = "-----BEGIN RSA PUBLIC KEY-----"
        footer = "-----END RSA PUBLIC KEY-----"
    else:
        header = "-----BEGIN RSA PRIVATE KEY-----"
        footer = "-----END RSA PRIVATE KEY-----"
    
    return f"{header}\n" + "\n".join(lines) + f"\n{footer}"


def pem_to_key(pem_string):
    """
    Parse PEM format back to key dictionary.
    """
    lines = pem_string.strip().split('\n')
    
    # Remove header and footer
    content_lines = [l for l in lines if not l.startswith('-----')]
    
    # Decode base64
    key_b64 = ''.join(content_lines)
    key_json = base64.b64decode(key_b64).decode()
    
    return json.loads(key_json)


# =============================================================================
# RSA SIGNING
# =============================================================================

def hash_message(message):
    """
    Hash message using SHA-256.
    
    SHA-256 produces a 256-bit (32 byte) hash.
    We convert this to an integer for RSA operations.
    
    Note: We use hashlib for SHA-256 as it's not part of RSA.
    RSA is the signature algorithm, SHA-256 is the hash function.
    
    Why hash before signing?
    - RSA can only sign data smaller than n
    - Hashing reduces any message to fixed 256 bits
    - Also provides additional security properties
    """
    hash_bytes = hashlib.sha256(message.encode('utf-8')).digest()
    hash_int = int.from_bytes(hash_bytes, byteorder='big')
    hash_hex = hashlib.sha256(message.encode('utf-8')).hexdigest()
    
    print(f"[HASH] Message: '{message[:50]}...' (truncated)")
    print(f"[HASH] SHA-256: {hash_hex}")
    print(f"[HASH] As integer: {hash_int}")
    
    return hash_int, hash_hex


def sign_message(message, private_key_pem):
    """
    Sign a message using RSA private key.
    
    Algorithm:
    1. Hash the message: h = SHA256(message)
    2. Convert hash to integer: m = int(h)
    3. Sign: signature = m^d mod n
    
    Args:
        message: String message to sign
        private_key_pem: Private key in PEM format
    
    Returns:
        str: Base64-encoded signature
    """
    print("\n" + "="*60)
    print("[RSA SIGNING PROCESS]")
    print("="*60)
    
    # Parse private key
    private_key = pem_to_key(private_key_pem)
    d = private_key['d']
    n = private_key['n']
    
    print(f"[SIGN] Private exponent d: {str(d)[:50]}...")
    print(f"[SIGN] Modulus n: {str(n)[:50]}...")
    
    # Step 1: Hash the message
    print("\n[SIGN] Step 1: Hashing message with SHA-256...")
    hash_int, hash_hex = hash_message(message)
    
    # Step 2: Sign using RSA
    # signature = hash^d mod n
    print("\n[SIGN] Step 2: Computing signature = hash^d mod n...")
    print(f"[SIGN] This uses modular exponentiation (square-and-multiply)")
    
    signature_int = power_mod(hash_int, d, n)
    print(f"[SIGN] Signature (int): {str(signature_int)[:50]}...")
    
    # Convert to bytes and base64
    sig_bytes = signature_int.to_bytes((signature_int.bit_length() + 7) // 8, byteorder='big')
    signature_b64 = base64.b64encode(sig_bytes).decode()
    
    print(f"[SIGN] Signature (base64): {signature_b64[:50]}...")
    print("[SIGN] Signing complete!")
    
    return signature_b64


# =============================================================================
# RSA VERIFICATION
# =============================================================================

def verify_signature(message, signature_b64, public_key_pem):
    """
    Verify an RSA signature.
    
    Algorithm:
    1. Hash the original message: h = SHA256(message)
    2. Convert hash to integer: m = int(h)
    3. Recover hash from signature: m' = signature^e mod n
    4. Compare: if m == m' then signature is VALID
    
    Args:
        message: Original message string
        signature_b64: Base64-encoded signature
        public_key_pem: Public key in PEM format
    
    Returns:
        bool: True if signature is valid, False otherwise
    """
    print("\n" + "="*60)
    print("[RSA VERIFICATION PROCESS]")
    print("="*60)
    
    try:
        # Parse public key
        public_key = pem_to_key(public_key_pem)
        e = public_key['e']
        n = public_key['n']
        
        print(f"[VERIFY] Public exponent e: {e}")
        print(f"[VERIFY] Modulus n: {str(n)[:50]}...")
        
        # Step 1: Hash the message
        print("\n[VERIFY] Step 1: Hashing original message...")
        original_hash_int, original_hash_hex = hash_message(message)
        
        # Step 2: Decode signature
        print("\n[VERIFY] Step 2: Decoding signature...")
        sig_bytes = base64.b64decode(signature_b64)
        signature_int = int.from_bytes(sig_bytes, byteorder='big')
        print(f"[VERIFY] Signature (int): {str(signature_int)[:50]}...")
        
        # Step 3: Recover hash from signature
        # recovered_hash = signature^e mod n
        print("\n[VERIFY] Step 3: Recovering hash = signature^e mod n...")
        recovered_hash_int = power_mod(signature_int, e, n)
        print(f"[VERIFY] Recovered hash (int): {str(recovered_hash_int)[:50]}...")
        
        # Step 4: Compare hashes
        print("\n[VERIFY] Step 4: Comparing hashes...")
        print(f"[VERIFY] Original hash:  {original_hash_int}")
        print(f"[VERIFY] Recovered hash: {recovered_hash_int}")
        
        is_valid = original_hash_int == recovered_hash_int
        
        if is_valid:
            print("[VERIFY] ✓ SIGNATURE VALID - Hashes match!")
        else:
            print("[VERIFY] ✗ SIGNATURE INVALID - Hashes do not match!")
        
        return is_valid
        
    except Exception as e:
        print(f"[VERIFY] Error during verification: {str(e)}")
        return False


# =============================================================================
# HELPER FUNCTIONS FOR API
# =============================================================================

def format_signed_message(message, signature_b64):
    """Format a signed message for embedding."""
    return f"[SIGNED]{signature_b64}|{message}"


def parse_signed_message(formatted_message):
    """Parse a formatted signed message."""
    if formatted_message.startswith("[SIGNED]"):
        content = formatted_message[8:]
        separator_index = content.find("|")
        if separator_index != -1:
            signature = content[:separator_index]
            message = content[separator_index + 1:]
            return True, signature, message
    return False, None, formatted_message


def get_key_info(key_pem):
    """Get information about an RSA key."""
    try:
        key = pem_to_key(key_pem)
        is_private = 'd' in key
        return {
            "type": "private" if is_private else "public",
            "size_bits": key.get('key_size', key['n'].bit_length()),
            "can_sign": is_private,
            "can_verify": True
        }
    except Exception as e:
        raise ValueError(f"Invalid key: {str(e)}")


# =============================================================================
# WRAPPER FUNCTIONS (for API compatibility)
# =============================================================================

def generate_rsa_keypair_pem(key_size=1024):
    """
    Generate RSA key pair and return in PEM format.
    
    Note: Using 1024-bit for demo. Real applications use 2048+.
    Key generation with larger sizes takes longer.
    """
    # Map requested size to actual generation size
    # For demo, we use smaller sizes to speed up generation
    actual_size = min(key_size, 1024)  # Cap at 1024 for demo speed
    
    private_key, public_key = generate_rsa_keypair(actual_size)
    
    private_pem = key_to_pem(private_key, 'private')
    public_pem = key_to_pem(public_key, 'public')
    
    return private_pem, public_pem


# =============================================================================
# DEMO / TEST
# =============================================================================

if __name__ == "__main__":
    print("="*60)
    print("RSA DIGITAL SIGNATURE - MANUAL IMPLEMENTATION DEMO")
    print("="*60)
    
    # Generate keys
    print("\n[DEMO] Generating RSA key pair (512-bit for demo speed)...")
    private_key, public_key = generate_rsa_keypair(512)
    
    private_pem = key_to_pem(private_key, 'private')
    public_pem = key_to_pem(public_key, 'public')
    
    print("\n[DEMO] Public Key (PEM):")
    print(public_pem)
    
    # Sign a message
    message = "Hello, this is a test message for RSA signature!"
    print(f"\n[DEMO] Message to sign: '{message}'")
    
    signature = sign_message(message, private_pem)
    print(f"\n[DEMO] Signature: {signature}")
    
    # Verify signature
    print("\n[DEMO] Verifying signature...")
    is_valid = verify_signature(message, signature, public_pem)
    print(f"\n[DEMO] Verification result: {'VALID ✓' if is_valid else 'INVALID ✗'}")
    
    # Test with modified message
    print("\n[DEMO] Testing with modified message...")
    is_valid_modified = verify_signature(message + " MODIFIED", signature, public_pem)
    print(f"[DEMO] Modified message verification: {'VALID ✓' if is_valid_modified else 'INVALID ✗'}")
