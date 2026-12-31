import threading,http.server
from playwright.sync_api import sync_playwright
import os
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def translate_path(s,p):
        p=p.split('?')[0];return '/home/claude/foule/bake.html' if p=='/bake.html' else '/home/claude/palet-breton'+p
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8271),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print(m.text[:200]))
    g.goto('http://127.0.0.1:8271/bake.html');open('brut.json','w').write(g.evaluate('go()'));b.close()
