"""The API: counts visits in PostgreSQL. Reads the database password from a Docker secret."""
import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import psycopg


def connect():
    with open(os.environ["DB_PASSWORD_FILE"]) as f:
        password = f.read().strip()
    return psycopg.connect(host=os.environ["DB_HOST"], dbname="app", user="app", password=password)


class Api(BaseHTTPRequestHandler):
    def reply(self, status, data):
        body = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/health":
            return self.reply(200, {"ok": True})
        if self.path == "/api/visits":
            with connect() as db:
                db.execute("CREATE TABLE IF NOT EXISTS visits (n integer NOT NULL)")
                db.execute("INSERT INTO visits VALUES (1)")
                count = db.execute("SELECT count(*) FROM visits").fetchone()[0]
            return self.reply(200, {"visits": count})
        self.reply(404, {"error": "not found"})


if __name__ == "__main__":
    print("api listening on port 8000", flush=True)
    ThreadingHTTPServer(("0.0.0.0", 8000), Api).serve_forever()
