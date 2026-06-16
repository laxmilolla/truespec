#!/usr/bin/env python3
"""
totp.py  –  Generate a TOTP code from a base32 secret.
Usage: python3 totp.py <BASE32_SECRET>
Requires: pip install pyotp
"""
import sys
import pyotp

if __name__ == '__main__':
    if len(sys.argv) != 2:
        print("Usage: totp.py <BASE32_SECRET>", file=sys.stderr)
        sys.exit(1)
    print(pyotp.TOTP(sys.argv[1]).now())
