import importlib,os,sys,tempfile,unittest,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
pack=importlib.import_module('09_package_model')
class ArtifactTests(unittest.TestCase):
    def test_package(self):
        raw=Path(os.environ.get('EDUPULSE_RAW',Path(__file__).resolve().parents[1]/'01_Raw_Data'))
        with tempfile.TemporaryDirectory() as tmp:
            out=Path(tmp);m=pack.package(raw,out)
            self.assertEqual(m['artifact_sha256'],pack.digest(out/'model.joblib'))
            self.assertEqual(m['training_count'],json.loads((out/'evaluation_metrics.json').read_text())['n'])
            self.assertEqual(len(m['features']),9)
            self.assertEqual(len(m['raw_sha256']),4)
            self.assertEqual(m['alpha'],10)
