import importlib.util
import json
from pathlib import Path
import unittest
import jsonschema

ROOT=Path(__file__).resolve().parents[2]
spec=importlib.util.spec_from_file_location('exporter',ROOT/'analytics/04_export_web_data.py')
exporter=importlib.util.module_from_spec(spec)
spec.loader.exec_module(exporter)

class ExportTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls): cls.p=exporter.build(ROOT)
    def test_schema_and_determinism(self):
        schema=json.loads((ROOT/'contracts/education-export.schema.json').read_text())
        jsonschema.Draft202012Validator(schema).validate(self.p)
        self.assertEqual(self.p,exporter.build(ROOT))
    def test_observations(self):
        keys={(r['entityCode'],r['indicator'],r['year']) for r in self.p['observations']}
        self.assertEqual(len(keys),len(self.p['observations']))
        self.assertTrue(all(2015<=r['year']<=2020 for r in self.p['observations']))
        self.assertNotIn(('NGA','oos_total_count',2020),keys)
        self.assertEqual(next(r['value'] for r in self.p['observations'] if (r['entityCode'],r['indicator'],r['year'])==('OWID_WRL','oos_total_count',2018)),256719700)
    def test_labels(self):
        self.assertEqual(next(r['entityType'] for r in self.p['entities'] if r['code']=='OWID_WRL'),'aggregate')
        for r in self.p['priorities']:
            self.assertNotEqual(r['entityCode'],'OWID_WRL')
            self.assertEqual(r['available'],sum(v is not None for v in r['components'].values()))
            self.assertEqual(r['status']=='comparable',r['available']==3)
        for r in self.p['predictions']:
            self.assertIsNone(r['residualYears'])
            self.assertEqual(r['evaluation'],'in_sample' if r['observedYears'] is not None else 'unlabelled_inference')
    def test_invalid_values(self):
        for s in ('nan','inf','-inf'):
            with self.assertRaises(ValueError): exporter.num(s)
        self.assertIsNone(exporter.num(''))
        with self.assertRaises(ValueError): exporter.year('2020.5')

if __name__=='__main__': unittest.main()
