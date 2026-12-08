import unittest
from backend.engine import sample
class EngineTests(unittest.TestCase):
    def test_idle(self):
        self.assertFalse(sample()["detected"])
    def test_mitigation(self):
        x=sample(20)
        self.assertTrue(x["detected"])
        self.assertAlmostEqual(x["ratio"],.95)
        self.assertAlmostEqual(x["ingress"],x["forwarded"]+x["blocked"])
    def test_disabled(self):
        self.assertEqual(sample(20,enabled=False)["blocked"],0)
    def test_observe(self):
        self.assertEqual(sample(20,policy="observe")["blocked"],0)
if __name__=="__main__": unittest.main()
