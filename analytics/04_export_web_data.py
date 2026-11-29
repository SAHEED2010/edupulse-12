"""Deterministic v1 bridge from the prepared team CSVs to the web application."""
import argparse
import csv
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GROUPS = {
    'basic': ('basic_edu_share_cleaned.csv', {'no_formal_edu_pct':'percent','some_formal_edu_pct':'percent'}),
    'learning': ('learning_adjusted_years_cleaned.csv', {'learning_adjusted_years':'years'}),
    'out_of_school': ('out_of_school_children_cleaned.csv', {'oos_male_count':'persons','oos_female_count':'persons','oos_total_count':'persons','oos_female_share_pct':'percent'}),
    'gender': ('gender_edu_gap_cleaned.csv', {f'{level}_{ratio}_{sex}':'percent' for level,ratio in [('primary','ner'),('secondary','ner'),('tertiary','ger')] for sex in ['female','male']} | {f'{level}_gender_gap_pp':'percentage_points' for level in ['primary','secondary','tertiary']}),
}
COMPONENTS = ('learning_deficit_norm','no_formal_edu_norm','oos_burden_norm')

def read(path):
    with path.open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))

def num(value):
    if value is None or not str(value).strip(): return None
    n = float(value)
    if not math.isfinite(n): raise ValueError(f'Non-finite value: {value}')
    return int(n) if n.is_integer() else n

def year(value):
    n = num(value)
    if n is not None and not isinstance(n,int): raise ValueError(f'Invalid year: {value}')
    return n

def classify(code):
    if code == 'OWID_WRL': return 'aggregate'
    if code == 'OWID_KOS' or (len(code)==3 and code.isascii() and code.isalpha() and code.isupper()): return 'country_or_territory'
    return 'unclassified'

def build(root):
    data = root/'analytics'/'02_Cleaned_Data'
    entities, observations, seen, sources = {}, [], set(), []
    for sid,(filename,fields) in GROUPS.items():
        path = data/filename
        sources.append({'id':sid,'title':filename,'url':str(path.relative_to(root)),'licenceStatus':'pending'})
        for row in read(path):
            if not 2015 <= int(row["Year"]) <= 2020: continue
            code = row['Code'].strip()
            if not code: continue  # Uncoded aggregates not reliably joinable; retain original CSVs.
            typ = classify(code)
            if row['entity_type']=='Regional/Income Aggregate': typ='aggregate'
            if code=='OWID_KOS': typ='country_or_territory'
            entity = {'code':code,'name':row['Entity'],'entityType':typ}
            if code in entities and entities[code]!=entity: raise ValueError(f'Conflicting entity metadata: {code}')
            entities[code]=entity
            y=year(row['Year'])
            for field,unit in fields.items():
                key=(code,field,y)
                if key in seen: raise ValueError(f'Duplicate observation: {key}')
                seen.add(key)
                v=num(row[field])
                if v is not None and (unit=='persons' and (v<0 or not isinstance(v,int)) or unit=='years' and v<0 or unit=='percent' and (v<0 or ('ger' not in field and v>100))): raise ValueError(f'Invalid {key}: {v}')
                # Export sparse observed values. Absent code/indicator/year means unavailable, never zero.
                if v is not None:
                    observations.append({'entityCode':code,'indicator':field,'year':y,'value':v,'unit':unit,'sourceId':sid,'kind':'observed'})
    priorities, metrics, predictions = [], [], []
    p=root/'analytics'/'03_Analysis'/'country_priority_ranking.csv'
    if p.exists():
        for r in read(p):
            code=r['Code']; parts={k:num(r[k]) for k in COMPONENTS}; available=sum(v is not None for v in parts.values())
            if code not in entities or entities[code]['entityType']!='country_or_territory' or available!=num(r['indicators_available']): raise ValueError(f'Invalid priority: {code}')
            score=num(r['priority_score_0_100'])
            if available==0: score=None
            priorities.append({'entityCode':code,'score':score,'tier':r['priority_tier'] or None if score is not None else None,'available':available,'required':3,'status':'comparable' if available==3 else 'provisional' if available else 'unavailable','components':parts})
    p=root/'analytics'/'05_Models'/'model_cv_benchmark.csv'
    if p.exists():
        for r in read(p): metrics.append({'model':r['Model'],'r2':num(r['CV_R2']),'maeYears':num(r['CV_MAE_yrs']),'rmseYears':num(r['CV_RMSE_yrs']),'evaluation':'reported_cv'})
    p=root/'analytics'/'05_Models'/'improved_country_model_outputs.csv'
    if p.exists():
        for r in read(p):
            code=r['Code']; observed=num(r['lays_lays']); estimated=num(r['predicted_lays'])
            if code not in entities or entities[code]['entityType']!='country_or_territory': raise ValueError(f'Invalid prediction entity: {code}')
            predictions.append({'entityCode':code,'observedYears':observed,'observedYear':year(r['lays_year']),'estimatedYears':estimated,'evaluation':'in_sample' if observed is not None else 'unlabelled_inference','residualYears':None})
    for rows in (priorities,predictions):
        if len({r['entityCode'] for r in rows})!=len(rows): raise ValueError('Duplicate analytical entity')
    return {'schemaVersion':'1.0.0','methodologyVersion':'legacy-baseline-labelled-v1','sources':sorted(sources,key=lambda r:r['id']),'entities':sorted(entities.values(),key=lambda r:r['code']),'observations':sorted(observations,key=lambda r:(r['entityCode'],r['indicator'],r['year'])),'priorities':sorted(priorities,key=lambda r:r['entityCode']),'modelMetrics':sorted(metrics,key=lambda r:r['model']),'predictions':sorted(predictions,key=lambda r:r['entityCode'])}

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output',type=Path,default=ROOT/'web'/'src'/'data'/'generated'/'education-export.json')
    args=parser.parse_args()
    import jsonschema
    payload=build(ROOT)
    jsonschema.Draft202012Validator(json.loads((ROOT/'contracts'/'education-export.schema.json').read_text())).validate(payload)
    args.output.parent.mkdir(parents=True,exist_ok=True)
    temp=args.output.with_suffix('.tmp')
    temp.write_text(json.dumps(payload,ensure_ascii=False,allow_nan=False,separators=(',',':'))+'\n',encoding='utf-8')
    temp.replace(args.output)
    print(json.dumps({k:len(payload[k]) for k in ['entities','observations','priorities','modelMetrics','predictions']}))
    if not payload['priorities'] or not payload['predictions']: print('NOTICE: missing baseline analytics; relevant views must show unavailable.')
if __name__=='__main__': main()
