"""Offline tests for the local, read-only viewer."""
from pathlib import Path
import runpy
from threading import Thread
from http.client import HTTPConnection
import unittest

viewer = runpy.run_path(str(Path(__file__).parent/'dist/live.py'))
class TestLocal(unittest.TestCase):
    def test_safe_output(self):
        data = [dict(riotId='NotForDisplay',team='ORDER',championName='Lux',scores={'kills':3,'creepScore':9},items=[{'displayName':'<unsafe>'}])]
        body = viewer['scoreboard'](data,67)
        for value in ['Lux','1:07','3 /','&lt;unsafe&gt;']:
            self.assertIn(value,body)
        self.assertNotIn('NotForDisplay',body)
        self.assertNotIn('<unsafe>',body)

    def test_loopback(self):
        handler=viewer['Local']
        handler.do_GET.__globals__['read_game']=lambda key: {'gameTime':81,'gameMode':'CLASSIC','mapNumber':11} if key=='gamestats' else [dict(team='CHAOS',championName='Jhin')]
        with viewer['HTTPServer'](('127.0.0.1',0),handler) as s:
            s.server_name_local=f'127.0.0.1:{s.server_port}'
            t=Thread(target=s.serve_forever,daemon=True)
            t.start()
            try:
                for path,host,expected in [('/',s.server_name_local,200),('/','other.example',404),('/other',s.server_name_local,404)]:
                    client=HTTPConnection('127.0.0.1',s.server_port,timeout=3)
                    client.request('GET',path,headers={'Host':host})
                    response=client.getresponse()
                    self.assertEqual(response.status,expected)
                    body=response.read()
                    if expected==200:self.assertIn(b'Jhin',body)
                    client.close()
            finally:
                s.shutdown()
                t.join()

if __name__=='__main__':
    unittest.main()
