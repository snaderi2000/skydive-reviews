import base64
import contextlib
import hashlib
import io
import json
import unittest
import zlib
from unittest.mock import patch
import calibrate
import grade_calibration as grade

class CalibrationTests(unittest.TestCase):
    def test_frozen(self):
        with self.assertRaises(SystemExit):
            calibrate.prepare(base64.b64encode(zlib.compress(b"[]")))

    def test_mock(self):
        data = json.dumps([["demo","NONE",["Fixture"]]]*100).encode()
        with patch.object(calibrate, "DIGEST", hashlib.sha256(data).hexdigest()):
            batch = calibrate.prepare(base64.b64encode(zlib.compress(data)))
        self.assertEqual(json.loads(batch[0])["input"], '["demo", "NONE", ["Fixture"]]')
        def fake(_):
            return {"usage":{"input_tokens":400,"output_tokens":20},
                    "status":"completed","output":[{"type":"message",
                    "content":[{"text":'{"grade":0}'}]}]}
        with contextlib.redirect_stdout(io.StringIO()) as logs:
            calibrate.run(batch, fake)
        self.assertEqual(grade.parse(logs.getvalue()), ([0]*100, 0.1))
        with self.assertRaises(ValueError):
            grade.parse(logs.getvalue()*2)
        with self.assertRaises(ValueError):
            grade.parse("")

    def test_denominators(self):
        stats = grade.score([0,0,4,3],[0,4,2,0])
        self.assertEqual(stats["false positives among exclusions"],(1,2))
        self.assertEqual(stats["precision"],(1,2))
        self.assertEqual(stats["recall"],(1,2))
        self.assertEqual(stats["within one"],(0,1))
        self.assertEqual(grade.score([0],[0])["precision"],(0,0))
