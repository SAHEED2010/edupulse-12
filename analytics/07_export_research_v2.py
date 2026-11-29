"""Overlay revised research on validated v1 observations; keep baseline exporter intact."""
import argparse, importlib.util, json
from pathlib import Path
import pandas as pd
import jsonschema

def load_module(path):
    spec=importlib.util.spec_from_file_location('baseline_export',path)
    module=importlib.util.module_from_spec(spec); spec.loader.exec_module(module); return module

def overlay(base, priorities, predictions, metrics):
    def number(x): return None if pd.isna(x) else float(x)
    codes={e['code'] for e in base['entities'] if e['entityType']=='country_or_territory'}
    for frame in (priorities,predictions):
        if frame.Code.duplicated().any() or set(frame.Code)!=codes: raise ValueError('Research entity coverage mismatch')
    parts={'learning_deficit_norm':'learning_adjusted_years_component','no_formal_edu_norm':'no_formal_edu_pct_component','oos_burden_norm':'oos_total_count_component'}
    p=[]; q=[]
    for r in priorities.to_dict('records'):
        components={k:number(r[v]) for k,v in parts.items()}; available=sum(v is not None for v in components.values()); status=['unavailable','provisional','provisional','comparable'][available]
        score=number(r['score'])
        if r['status']!=status or (score is not None)!=(available==3): raise ValueError('Priority invariant')
        p.append(dict(entityCode=r['Code'],score=score,tier=None,available=available,required=3,status=status,components=components))
    for r in predictions.to_dict('records'):
        if r['evaluation']=='unavailable': continue
        observed=number(r['learning_adjusted_years']); estimate=number(r['estimatedYears']); residual=number(r['residualYears']); year=number(r['learning_adjusted_years_year'])
        if estimate is None or (r['evaluation']=='out_of_fold' and (observed is None or residual is None or abs(observed-estimate-residual)>1e-9)) or (r['evaluation']=='unlabelled_inference' and (observed is not None or residual is not None)): raise ValueError('Prediction invariant')
        q.append(dict(entityCode=r['Code'],observedYears=observed,observedYear=int(year) if year is not None else None,estimatedYears=estimate,evaluation=r['evaluation'],residualYears=residual))
    return dict(base,methodologyVersion='research-v2-candidate',priorities=sorted(p,key=lambda r:r['entityCode']),predictions=sorted(q,key=lambda r:r['entityCode']),modelMetrics=[{k:metrics[k] for k in ('model','evaluation','r2','maeYears','rmseYears')}])

def main():
    p=argparse.ArgumentParser(); p.add_argument('--root',type=Path,required=True); p.add_argument('--research',type=Path,required=True); p.add_argument('--output',type=Path,required=True); a=p.parse_args()
    base=load_module(a.root/'analytics/04_export_web_data.py').build(a.root)
    payload=overlay(base,pd.read_csv(a.research/'priorities_v2.csv'),pd.read_csv(a.research/'predictions_v2.csv'),json.loads((a.research/'report.json').read_text())['metrics'])
    jsonschema.Draft202012Validator(json.loads((a.root/'contracts/education-export.schema.json').read_text())).validate(payload)
    a.output.parent.mkdir(parents=True,exist_ok=True); tmp=a.output.with_suffix('.tmp'); tmp.write_text(json.dumps(payload,allow_nan=False,separators=(',',':'))+'\n'); tmp.replace(a.output)
if __name__=='__main__': main()
