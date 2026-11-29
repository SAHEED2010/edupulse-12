import json
from pathlib import Path
import pandas as pd
import jsonschema
ROOT = Path(__file__).resolve().parents[1]

def load(path, schema):
    data=json.loads(Path(path).read_text())
    jsonschema.Draft202012Validator(json.loads(Path(schema).read_text())).validate(data)
    if data['methodologyVersion'] != 'research-v2-candidate':
        raise ValueError('Generate the revised A03 export first.')
    return data

def tables(data):
    entities=pd.DataFrame(data['entities'])
    names=entities.set_index('code')['name']
    obs=pd.DataFrame(data['observations'])
    obs=obs[(obs.kind=='observed') & obs.entityCode.isin(entities.loc[entities.entityType=='country_or_territory','code'])].copy()
    priority=pd.json_normalize(data['priorities'])
    ranked=priority[priority.status=='comparable'].sort_values(['score','entityCode'],ascending=[False,True]).copy()
    ranked['rank']=range(1,len(ranked)+1)
    priority=priority.merge(ranked[['entityCode','rank']],on='entityCode',how='left')
    predictions=pd.DataFrame(data['predictions'])
    for frame in (obs,priority,predictions): frame['country']=frame.entityCode.map(names)
    return entities,obs,priority,predictions
