#!/usr/bin/env python3
"""Local static server with clean URL support for Vercel and Cloudflare style routes."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from urllib.parse import unquote, urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROUTES = {
    "/": "/index.html",
    "/warehouse": "/warehouse.html",
    "/cask-journey": "/cask-journey.html",
    "/portfolio": "/portfolio.html",
    "/faq": "/faq.html",
    "/enquire": "/enquire.html",
    "/cask-and-charter": "/index.html",
    "/cask-and-charter.html": "/index.html",
}


class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        parsed = urlparse(path)
        clean = unquote(parsed.path)
        if clean in ROUTES:
            clean = ROUTES[clean]
        elif clean.endswith("/") and clean[:-1] in ROUTES:
            clean = ROUTES[clean[:-1]]
        elif not os.path.splitext(clean)[1]:
            candidate = clean + ".html"
            if os.path.exists(os.path.join(ROOT, candidate.lstrip("/"))):
                clean = candidate
        return super().translate_path(clean)

    def log_message(self, format, *args):
        print("[%s] %s" % (self.log_date_time_string(), format % args))


if __name__ == "__main__":
    os.chdir(ROOT)
    server = ThreadingHTTPServer(("127.0.0.1", 4173), Handler)
    print("Serving Cask and Charter at http://127.0.0.1:4173")
    server.serve_forever()
