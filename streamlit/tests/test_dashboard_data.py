import os,sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from dashboard_data import load,tables
class DashboardTests(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.data=load(os.environ['EDUPULSE_EXPORT'],os.environ['EDUPULSE_SCHEMA']);cls.e,cls.o,cls.p,cls.q=tables(cls.data)
 def test_observed(self): self.assertEqual(set(self.o.kind),{'observed'});self.assertNotIn('OWID_WRL',set(self.o.entityCode))
 def test_ranks(self):
  ranked=self.p[self.p.status=='comparable'].sort_values('rank');self.assertEqual(list(ranked['rank']),list(range(1,len(ranked)+1)));self.assertTrue(ranked.score.is_monotonic_decreasing)
 def test_incomplete(self): self.assertTrue(self.p.loc[self.p.status!='comparable',['score','rank']].isna().all().all())
 def test_residual(self): self.assertTrue(self.q.loc[self.q.evaluation!='out_of_fold','residualYears'].isna().all())
 def test_coverage(self): self.assertEqual(len(self.p),int((self.e.entityType=='country_or_territory').sum()))
if __name__=='__main__':unittest.main()
