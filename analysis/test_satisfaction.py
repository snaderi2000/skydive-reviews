import unittest
from datetime import date, timedelta
from satisfaction import satisfaction

today = date(2026,12,20)
def row(i, rating=5, source='Direct', age=0, os='macOS'):
    return dict(repo='test/app', eligible=True, id=i, account=i, rating=rating,
                source=source, os=os, timestamp=(today-timedelta(days=age)).isoformat())
d = [row(i) for i in range(5)]
g = [row(i,1,'GitHub') for i in range(5,55)]

class TestSatisfaction(unittest.TestCase):
    def test_thresholds(self):
        self.assertIsNone(satisfaction(g+d[:4],today)['overall'])
        self.assertEqual(satisfaction(g[:4]+d,today)['overall'],100)
        self.assertEqual(satisfaction(g[:5]+d,today)['overall'],80)
        self.assertEqual(satisfaction(g+d,today)['overall'],80)
        self.assertTrue(satisfaction(g+d,today)['provisional'])
        self.assertFalse(satisfaction([row(i) for i in range(20)],today)['provisional'])
    def test_decay(self):
        result=satisfaction([row(1),row(2,1,age=30),row(3,1,age=90)],today)
        self.assertEqual(result['n_direct'],2)
        self.assertAlmostEqual(result['direct'],100/1.5)
    def test_overlap(self):
        rows=[row(1,1,'GitHub'),row(1,5,age=3,os='Windows'),row(1,1,age=7)]
        self.assertEqual(satisfaction(rows,today)['direct'],100)
        self.assertEqual(satisfaction(rows,today,platform='macOS')['n_github'],0)
    def test_no_inference(self):
        self.assertIsNone(satisfaction([row(1)|{'eligible':False}],today)['direct'])
        with self.assertRaises(ValueError):
            satisfaction([row(1,None,'GitHub')],today)
