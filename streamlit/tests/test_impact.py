import sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from impact import assess
class ImpactTests(unittest.TestCase):
    def test_example(self):
        a=assess(1000,1,250000000,350000,75000,400)
        self.assertEqual(a['new_only']['learners'],714)
        self.assertEqual(a['mixed']['learners'],1000)
        self.assertEqual(a['mixed']['equal_reach_savings'],110000000)
    def test_edges(self):
        self.assertEqual(assess(10,2,0,10,0,5)['mixed']['learners'],2)
        self.assertEqual(assess(10,1,50,10,20,10)['mixed']['reused'],0)
        self.assertEqual(assess(0,1,0,10,0,10)['mixed']['cost'],0)
        with self.assertRaises(ValueError): assess(1,0,10,1,0,1)
    def test_exhaustive_small(self):
        for k in (1,2,3):
            for b in range(15):
                for cr in (0,2,5):
                    for s in range(5):
                        a=assess(4,k,b,3,cr,s)['mixed']
                        feasible=[( (n+r)//k,-(n*3+r*cr),r) for n in range(4*k+1) for r in range(s+1) if n+r<=4*k and (n+r)%k==0 and n*3+r*cr<=b]
                        self.assertEqual((a['learners'],-a['cost'],a['reused']),max(feasible))

    def test_shared_contract(self):
        import json
        path=Path(__file__).resolve().parents[2]/'contracts/planner-cases.json'
        for case in json.loads(path.read_text()):
            self.assertEqual(assess(*case['input']),case['result'])
