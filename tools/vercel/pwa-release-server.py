#!/usr/bin/env python3

from __future__ import annotations

import http.server
from pathlib import Path
import socketserver
import sys
from urllib.parse import urlparse


class ReleaseHandler(http.server.SimpleHTTPRequestHandler):
    current_root = sys.argv[1]
    next_root = sys.argv[2]

    def __init__(self, *args: object, **kwargs: object) -> None:
        super().__init__(*args, directory=ReleaseHandler.current_root, **kwargs)

    def do_GET(self) -> None:  # noqa: N802 - stdlib handler API
        if self.path == "/__switch-release":
            ReleaseHandler.current_root = ReleaseHandler.next_root
            self.send_response(204)
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            return

        self.directory = ReleaseHandler.current_root
        request_path = urlparse(self.path).path
        requested_file = Path(self.directory, request_path.lstrip("/"))
        if request_path != "/" and not requested_file.exists():
            self.path = "/index.html"
        super().do_GET()

    def end_headers(self) -> None:
        path = self.path.split("?", 1)[0]
        if path in {"/sw.js", "/registerSW.js", "/pwa-update.js", "/pwa-refresh.html"}:
            self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        super().end_headers()

    def log_message(self, format: str, *args: object) -> None:
        return


class ReusableTcpServer(socketserver.TCPServer):
    allow_reuse_address = True


def main() -> None:
    port = int(sys.argv[3])
    with ReusableTcpServer(("127.0.0.1", port), ReleaseHandler) as server:
        server.serve_forever()


if __name__ == "__main__":
    main()
