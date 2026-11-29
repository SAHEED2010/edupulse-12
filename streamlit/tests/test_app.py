import unittest,sys
from pathlib import Path
from streamlit.testing.v1 import AppTest
ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'streamlit'))
class AppTests(unittest.TestCase):
    def test_pages(self):
        for page in ['Overview','Exploratory analysis','Country priorities','Model evaluation','SDG 12 impact','Methodology']:
            with self.subTest(page=page):
                app=AppTest.from_file(str(ROOT/'streamlit/app.py'),default_timeout=60).run()
                self.assertFalse(app.exception)
                self.assertFalse(app.error)
                app.sidebar.radio[0].set_value(page).run()
                self.assertFalse(app.exception)
                self.assertFalse(app.error)

    def test_impact_interaction(self):
        app=AppTest.from_file(str(ROOT/'streamlit/app.py'),default_timeout=60).run()
        app.sidebar.radio[0].set_value('SDG 12 impact').run()
        self.assertFalse(app.exception)
        self.assertEqual(app.metric[1].value,'1000')
        app.slider[0].set_value(0).run()
        self.assertFalse(app.exception)
        self.assertEqual(app.metric[1].value,'714')
        self.assertEqual(app.metric[2].value,'0')
