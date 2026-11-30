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
    validate_integrity(data)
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

def validate_integrity(data):
    def unique(keys, label):
        if len(set(keys)) != len(keys): raise ValueError('Duplicate '+label)
    unique([e['code'].upper() for e in data['entities']], 'entity')
    unique([s['id'] for s in data['sources']], 'source')
    for key in ('priorities','predictions'):
        unique([p['entityCode'] for p in data[key]],key)
    entities={e['code'] for e in data['entities']}
    countries={e['code'] for e in data['entities'] if e['entityType']=='country_or_territory'}
    sources={s['id'] for s in data['sources']}
    for o in data['observations']:
        if o['entityCode'] not in entities or o['sourceId'] not in sources: raise ValueError('Unknown observation reference')
    for p in data['priorities']:
        n=sum(v is not None for v in p['components'].values())
        if p['entityCode'] not in countries or p['required']!=3 or p['available']!=n or p['status']!=['unavailable','provisional','provisional','comparable'][n] or (p['score'] is not None)!=(n==3) or (n!=3 and p['tier'] is not None): raise ValueError('Invalid priority assessment')
    for p in data['predictions']:
        if p['entityCode'] not in countries or p['estimatedYears'] is None: raise ValueError('Invalid prediction')
        if p['evaluation']=='out_of_fold':
            if p['observedYears'] is None or p['residualYears'] is None or abs(p['observedYears']-p['estimatedYears']-p['residualYears'])>1e-9: raise ValueError('Invalid residual')
        elif p['residualYears'] is not None or (p['evaluation']=='unlabelled_inference' and (p['observedYears'] is not None or p['observedYear'] is not None)): raise ValueError('Invalid prediction evaluation')
