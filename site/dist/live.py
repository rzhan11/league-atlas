"""League Atlas local viewer. Run with Python 3. No accounts or API keys needed."""
import html
import http.client
import json
import ssl
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, HTTPServer

# Public Riot game client CA from https://static.developer.riotgames.com/docs/lol/riotgames.pem
RIOT_CA = """-----BEGIN CERTIFICATE-----
MIIEIDCCAwgCCQDJC+QAdVx4UDANBgkqhkiG9w0BAQUFADCB0TELMAkGA1UEBhMC
VVMxEzARBgNVBAgTCkNhbGlmb3JuaWExFTATBgNVBAcTDFNhbnRhIE1vbmljYTET
MBEGA1UEChMKUmlvdCBHYW1lczEdMBsGA1UECxMUTG9MIEdhbWUgRW5naW5lZXJp
bmcxMzAxBgNVBAMTKkxvTCBHYW1lIEVuZ2luZWVyaW5nIENlcnRpZmljYXRlIEF1
dGhvcml0eTEtMCsGCSqGSIb3DQEJARYeZ2FtZXRlY2hub2xvZ2llc0ByaW90Z2Ft
ZXMuY29tMB4XDTEzMTIwNDAwNDgzOVoXDTQzMTEyNzAwNDgzOVowgdExCzAJBgNV
BAYTAlVTMRMwEQYDVQQIEwpDYWxpZm9ybmlhMRUwEwYDVQQHEwxTYW50YSBNb25p
Y2ExEzARBgNVBAoTClJpb3QgR2FtZXMxHTAbBgNVBAsTFExvTCBHYW1lIEVuZ2lu
ZWVyaW5nMTMwMQYDVQQDEypMb0wgR2FtZSBFbmdpbmVlcmluZyBDZXJ0aWZpY2F0
ZSBBdXRob3JpdHkxLTArBgkqhkiG9w0BCQEWHmdhbWV0ZWNobm9sb2dpZXNAcmlv
dGdhbWVzLmNvbTCCASIwDQYJKoZIhvcNAQEBBQADggEPADCCAQoCggEBAKoJemF/
6PNG3GRJGbjzImTdOo1OJRDI7noRwJgDqkaJFkwv0X8aPUGbZSUzUO23cQcCgpYj
21ygzKu5dtCN2EcQVVpNtyPuM2V4eEGr1woodzALtufL3Nlyh6g5jKKuDIfeUBHv
JNyQf2h3Uha16lnrXmz9o9wsX/jf+jUAljBJqsMeACOpXfuZy+YKUCxSPOZaYTLC
y+0GQfiT431pJHBQlrXAUwzOmaJPQ7M6mLfsnpHibSkxUfMfHROaYCZ/sbWKl3lr
ZA9DbwaKKfS1Iw0ucAeDudyuqb4JntGU/W0aboKA0c3YB02mxAM4oDnqseuKV/CX
8SQAiaXnYotuNXMCAwEAATANBgkqhkiG9w0BAQUFAAOCAQEAf3KPmddqEqqC8iLs
lcd0euC4F5+USp9YsrZ3WuOzHqVxTtX3hR1scdlDXNvrsebQZUqwGdZGMS16ln3k
WObw7BbhU89tDNCN7Lt/IjT4MGRYRE+TmRc5EeIXxHkQ78bQqbmAI3GsW+7kJsoO
q3DdeE+M+BUJrhWorsAQCgUyZO166SAtKXKLIcxa+ddC49NvMQPJyzm3V+2b1roP
SvD2WV8gRYUnGmy/N0+u6ANq5EsbhZ548zZc+BI4upsWChTLyxt2RxR7+uGlS1+5
EcGfKZ+g024k/J32XP4hdho7WYAS2xMiV83CfLR/MNi8oSMaVQTdKD8cpgiWJk3L
XWehWA==
-----END CERTIFICATE-----"""
TLS = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
TLS.load_verify_locations(cadata=RIOT_CA)


def read_game(resource):
    conn = http.client.HTTPSConnection("127.0.0.1", 2999, context=TLS, timeout=2)
    try:
        conn.request("GET", "/liveclientdata/" + resource)
        response = conn.getresponse()
        if response.status != 200:
            raise ValueError("No active game")
        return json.loads(response.read(2000000))
    finally:
        conn.close()


def escape(value):
    return html.escape(str(value))


def scoreboard(players, clock):
    mins, secs = divmod(max(0, int(clock)), 60)
    result = f"<h2>Summoner’s Rift · {mins}:{secs:02}</h2>"
    for side, label in (("ORDER", "Blue"), ("CHAOS", "Red")):
        result += f'<h3 class="{side}">{label} team</h3><table><tr><th>Champion</th><th>Level</th><th>K / D / A</th><th>CS</th><th>Items</th></tr>'
        for p in players:
            if p.get("team") != side:
                continue
            score = p.get("scores", {})
            kda = " / ".join(escape(score.get(key, "–")) for key in ("kills", "deaths", "assists"))
            items = " · ".join(escape(item.get("displayName", "")) for item in p.get("items", []))
            result += (f'<tr><td>{escape(p.get("championName","–"))}</td><td>{escape(p.get("level","–"))}</td>'
                       f'<td>{kda}</td><td>{escape(score.get("creepScore","–"))}</td><td>{items}</td></tr>')
        result += "</table>"
    return result


class Local(BaseHTTPRequestHandler):
    last = 0
    content = ""

    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.headers.get("Host") != self.server.server_name_local or self.path != "/":
            return self.send_error(404)
        if time.monotonic() - Local.last >= 5 or not Local.content:
            try:
                game = read_game("gamestats")
                if game.get("gameMode") != "CLASSIC" or game.get("mapNumber", 11) != 11:
                    Local.content = "<p>Waiting for a Summoner’s Rift match.</p>"
                else:
                    Local.content = scoreboard(read_game("playerlist"), game["gameTime"])
            except ssl.SSLCertVerificationError:
                Local.content = "<p>Riot certificate verification failed. Check the current Riot game client certificate.</p>"
            except (OSError, http.client.HTTPException, ValueError, KeyError, TypeError, AttributeError):
                Local.content = "<p>Waiting for League. Start a match or open the Practice Tool on this computer.</p>"
            Local.last = time.monotonic()
        body = ("""<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
        <meta http-equiv=refresh content=6><title>League Atlas · Local scoreboard</title>
        <style>body{background:#090e16;color:#f2f4fa;font:16px/1.5 system-ui;margin:5% auto;width:92%;max-width:1120px}
        h1{color:#e8c788}h2,p{color:#b8c6da}.ORDER{color:#83c9ff}.CHAOS{color:#ff9186}table{border-collapse:collapse;width:100%;background:#111925}
        th,td{text-align:left;padding:10px;border-bottom:1px solid #28303d}td:nth-child(3){white-space:nowrap}</style>
        <h1>League Atlas</h1><p>Local scoreboard · Refreshes every 6 seconds · Press Ctrl+C in the terminal to stop.</p>"""
                + Local.content).encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    with HTTPServer(("127.0.0.1", 0), Local) as server:
        server.server_name_local = f"127.0.0.1:{server.server_port}"
        url = "http://" + server.server_name_local + "/"
        print("League Atlas", url, "— press Ctrl+C to stop.")
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
