from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlsplit,parse_qs
import json
from engine import sample
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(Path(__file__).resolve().parents[1] / "frontend"),**kwargs)
    def do_GET(self):
        u=urlsplit(self.path)
        if u.path not in ("/api/sample","/health"):
            return super().do_GET()
        try:
            q=parse_qs(u.query)
            get=lambda k,d:q.get(k,[d])[0]
            data={"ok":True} if u.path=="/health" else sample(max(0,min(20,float(get("intensity",0)))),max(1,min(10,float(get("threshold",3)))),get("policy","adaptive"),get("enabled","true")=="true")
            body=json.dumps(data,allow_nan=False).encode()
            self.send_response(200)
        except (ValueError,KeyError):
            body=b'{"error":"invalid parameters"}'
            self.send_response(400)
        self.send_header("Content-Type","application/json")
        self.send_header("Cache-Control","no-store")
        self.end_headers()
        self.wfile.write(body)
if __name__=="__main__":
    ThreadingHTTPServer(("0.0.0.0",8080),Handler).serve_forever()
