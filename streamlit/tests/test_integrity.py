import copy
import json
import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from dashboard_data import validate_integrity

class IntegrityTests(unittest.TestCase):
    def test_corruption(self):
        fixture=json.loads((Path(__file__).resolve().parents[2]/'web/tests/fixtures/valid-export.json').read_text())
        validate_integrity(fixture)
        for mutate in (
            lambda d: d['entities'].append(d['entities'][0]),
            lambda d: d['sources'].append(d['sources'][0]),
            lambda d: d['observations'][0].update(sourceId='unknown'),
            lambda d: d['priorities'][0].update(available=2),
            lambda d: d['predictions'][0].update(residualYears=1),
        ):
            data=copy.deepcopy(fixture)
            mutate(data)
            with self.assertRaises(ValueError): validate_integrity(data)
