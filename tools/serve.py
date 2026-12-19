import http.server
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent / "look-test"
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 3000


class NoStoreHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


http.server.ThreadingHTTPServer(("127.0.0.1", PORT), NoStoreHandler).serve_forever()
