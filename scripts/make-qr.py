# Regenerate the site QR code (free, local, no third-party service).
#   python3 scripts/make-qr.py [URL]
# Needs `pip install segno`. Writes public/qr/site-qr.svg and .png.
import sys, segno
url = sys.argv[1] if len(sys.argv) > 1 else "https://goldyoptics.github.io/"
qr = segno.make(url, error="m")
qr.save("public/qr/site-qr.svg", scale=10, dark="#0e5f63", light="#ffffff", border=4)
qr.save("public/qr/site-qr.png", scale=24, dark="#0e5f63", light="#ffffff", border=4)
print("QR for", url)
