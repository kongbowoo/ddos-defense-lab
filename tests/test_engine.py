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

    def test_limit(self):
        x = sample(20, threshold=3, policy="limit", false_rate=1)
        self.assertAlmostEqual(x["attack"] - x["blocked"], 3)
        self.assertAlmostEqual(x["falseDrop"], x["normal"] * .01)
        self.assertAlmostEqual(x["ingress"], x["forwarded"] + x["blocked"] + x["falseDrop"])

    def test_custom_detection(self):
        self.assertAlmostEqual(sample(20, detection=80)["ratio"], .8)
        self.assertEqual(sample(20, policy="observe", false_rate=1)["falseDrop"], 0)


if __name__ == "__main__":
    unittest.main()
