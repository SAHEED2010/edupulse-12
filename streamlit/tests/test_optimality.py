"""Independent exhaustive allocation oracle."""
import unittest
from itertools import product
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from impact import assess

class OptimalityTest(unittest.TestCase):
    def test_exhaustive(self):
        for L,k,B,cn,cr,S in product(range(5),range(1,4),range(13),range(1,5),range(6),range(5)):
            for mode, result in assess(L,k,B,cn,cr,S).items():
                best=max(((n+r)//k,-(n*cn+r*cr),r)
                    for n in range(L*k+1) for r in range(min(S,L*k-n)+1)
                    if (n+r)%k==0 and n*cn+r*cr<=B
                    and (mode!='new_only' or r==0)
                    and (mode!='reuse_only' or n==0))
                self.assertEqual((result['learners'],-result['cost'],result['reused']),best,(L,k,B,cn,cr,S,mode))
