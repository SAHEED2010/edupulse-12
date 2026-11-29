import importlib,unittest,sys,os,json
from pathlib import Path
import pandas as pd
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
m=importlib.import_module('06_reproduce_and_evaluate'); e=importlib.import_module('07_export_research_v2')
class ResearchTests(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.master=m.prepare(Path(os.environ['EDUPULSE_RAW']));cls.p=m.priorities(cls.master);cls.q,cls.metrics=m.evaluate(cls.master)
 def test_keys(self): self.assertFalse(self.master.duplicated(m.KEY).any())
 def test_world(self): self.assertNotIn('World',set(self.master.Entity))
 def test_years(self): self.assertTrue(self.master.Year.between(2015,2020).all())
 def test_nulls(self): self.assertTrue(self.master.learning_adjusted_years.isna().any())
 def test_priority_coverage(self): self.assertEqual(len(self.p),self.master.Code.nunique())
 def test_priority_scores(self): self.assertTrue(self.p.loc[self.p.status!='comparable','score'].isna().all());self.assertTrue(self.p.loc[self.p.status=='comparable','score'].between(0,100).all())
 def test_residuals(self):
  q=self.q[self.q.evaluation=='out_of_fold'];np.testing.assert_allclose(q.learning_adjusted_years-q.estimatedYears,q.residualYears)
 def test_inference(self):
  q=self.q[self.q.evaluation=='unlabelled_inference'];self.assertTrue(q.learning_adjusted_years.isna().all());self.assertTrue(q.residualYears.isna().all())
 def test_deterministic(self):
  q,metrics=m.evaluate(self.master);pd.testing.assert_frame_equal(q,self.q);self.assertEqual(metrics,self.metrics)
 def test_overlay(self):
  root=Path(os.environ['EDUPULSE_ROOT']);base=e.load_module(root/'analytics/04_export_web_data.py').build(root);p=e.overlay(base,self.p,self.q,self.metrics);self.assertEqual(p['observations'],base['observations']);self.assertEqual(p['entities'],base['entities']);e.jsonschema.Draft202012Validator(json.loads((root/'contracts/education-export.schema.json').read_text())).validate(p)
 def test_duplicate_rejected(self):
  root=Path(os.environ['EDUPULSE_ROOT']);base=e.load_module(root/'analytics/04_export_web_data.py').build(root)
  with self.assertRaises(ValueError): e.overlay(base,pd.concat([self.p,self.p.iloc[:1]]),self.q,self.metrics)
if __name__=='__main__':unittest.main()
