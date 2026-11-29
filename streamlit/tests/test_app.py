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
        next(w for w in app.number_input if w.label=='Suitable reusable textbooks').set_value(0).run()
        self.assertFalse(app.exception)
        self.assertEqual(app.metric[1].value,'714')
        self.assertEqual(app.metric[2].value,'0')

        next(w for w in app.button if w.label=='Reset example').click().run()
        self.assertFalse(app.exception)
        self.assertEqual(app.metric[1].value,'1000')
        next(w for w in app.number_input if w.label=='Target learners').set_value(0).run()
        self.assertFalse(app.exception)
        self.assertEqual(app.metric[1].value,'0')

    def test_explorer_empty_selection(self):
        app=AppTest.from_file(str(ROOT/'streamlit/app.py'),default_timeout=60).run()
        app.sidebar.radio[0].set_value('Exploratory analysis').run()
        next(w for w in app.multiselect if w.label=='Observation years').set_value([]).run()
        self.assertFalse(app.exception)
        self.assertTrue(any('No observations match' in x.value for x in app.info))

    def test_expensive_reuse(self):
        app=AppTest.from_file(str(ROOT/'streamlit/app.py'),default_timeout=60).run()
        app.sidebar.radio[0].set_value('SDG 12 impact').run()
        next(w for w in app.number_input if w.label=='Reuse preparation and distribution cost (NGN)').set_value(5000).run()
        self.assertFalse(app.exception)
        self.assertEqual(app.metric[1].value,'714')
        self.assertEqual(app.metric[2].value,'0')
