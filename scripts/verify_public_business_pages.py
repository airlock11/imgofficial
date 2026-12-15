#!/usr/bin/env python3
"""Read-only public HTTPS and content checks for IMG legal/company pages.

Runs in GitHub Actions after a relevant website update. Never modifies DNS,
hosting, email, or Meta account settings.
"""
import ssl
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

BASE = "https://www.imgofficial.com"
PATHS = [
    "/",
    "/about/",
    "/img-live-studio/",
    "/img-live-studio/privacy/",
    "/img-live-studio/data-deletion/",
    "/img-live-studio/terms/",
    "/privacy/",
]
ALLOWED_HOSTS = {"imgofficial.com", "www.imgofficial.com"}
OPERATOR = "IMGRAVION SOFTWARE DEVELOPMENT SERVICES"
AGENT = "IMG-Business-Pages-Public-Check/1.0"
context = ssl.create_default_context()

def check(url):
    request = urllib.request.Request(url, headers={"User-Agent": AGENT, "Accept": "text/html"})
    with urllib.request.urlopen(request, context=context, timeout=18) as response:
        final_url = response.geturl()
        parsed = urllib.parse.urlsplit(final_url)
        if parsed.scheme != "https" or parsed.hostname not in ALLOWED_HOSTS:
            raise RuntimeError("unexpected non-HTTPS or external redirect: " + final_url)
        if response.status != 200:
            raise RuntimeError("HTTP " + str(response.status))
        body = response.read(300_000).decode("utf-8", "replace")
        if OPERATOR not in body:
            raise RuntimeError("registered business identity absent from public HTML")
        if "imgglobal@imgofficial.com" not in body:
            raise RuntimeError("official business email absent from public HTML")
        return "HTTP 200, TLS verified, identity present, final " + final_url

urls = [BASE + path for path in PATHS] + ["https://imgofficial.com/"]
pending = dict.fromkeys(urls)
for attempt in range(1, 6):
    for url in list(pending):
        try:
            result = check(url)
            print("PASS", url, result, flush=True)
            del pending[url]
        except (urllib.error.URLError, TimeoutError, OSError, RuntimeError, ValueError) as exc:
            pending[url] = str(exc)
            print("RETRY", attempt, url, str(exc), flush=True)
    if not pending:
        break
    if attempt < 5:
        time.sleep(15)
if pending:
    print("Public HTTPS checks failed:", file=sys.stderr)
    for url, error in pending.items():
        print("FAIL", url, error, file=sys.stderr)
    sys.exit(1)
print("PASS: all IMG business and app policy URLs are publicly accessible over HTTPS")
