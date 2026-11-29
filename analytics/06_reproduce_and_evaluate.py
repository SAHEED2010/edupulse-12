"""Versioned research outputs; never overwrite baseline. Run with --root and --output."""
import argparse, json, hashlib
from pathlib import Path
from functools import reduce
import numpy as np
import pandas as pd
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge
from sklearn.model_selection import KFold, cross_val_predict
from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error
KEY=['Entity','Code','Year']
MAPS={
'basic_edu_share':{'Share of population with no formal education, 1820-2020':'no_formal_edu_pct','Share of population with some formal education, 1820-2020':'some_formal_edu_pct'},
'learning_adjusted_years':{'Learning-Adjusted Years of School':'learning_adjusted_years'},
'out_of_school_children':{f'Out-of-school children, adolescents and youth of primary and secondary school age, {s} (number)':f'oos_{s}_count' for s in ['male','female']},
'gender_edu_gap':{f'Combined {kind} {level}, {s}':f'{level}_{abbr}_{s}' for kind,level,abbr in [('total net enrolment rate,','primary','ner'),('total net enrolment rate,','secondary','ner'),('gross enrolment ratio for','tertiary education','ger')] for s in ['female','male']}}
MAPS['gender_edu_gap']={k:v.replace('tertiary education','tertiary') for k,v in MAPS['gender_edu_gap'].items()}
def prepare(raw):
    frames=[]
    for name,mapping in MAPS.items():
        d=pd.read_csv(raw/f'{name}.csv').rename(columns=mapping)
        d=d[d.Code.notna() & d.Entity.ne('World') & d.Year.between(2015,2020)].copy()
        if name=='out_of_school_children':
            d['oos_total_count']=d.oos_male_count+d.oos_female_count
            d['oos_female_share_pct']=100*d.oos_female_count/d.oos_total_count.where(d.oos_total_count>0)
        if name=='gender_edu_gap':
            for level,abbr in [('primary','ner'),('secondary','ner'),('tertiary','ger')]:
                d[f'{level}_gender_gap_pp']=d[f'{level}_{abbr}_female']-d[f'{level}_{abbr}_male']
        if d.duplicated(KEY).any(): raise ValueError(f'Duplicate keys: {name}')
        frames.append(d)
    return reduce(lambda a,b:a.merge(b,on=KEY,how='outer',validate='one_to_one'),frames).sort_values(KEY).reset_index(drop=True)
def latest(master,fields):
    out=master[ ['Entity','Code'] ].drop_duplicates().set_index(['Entity','Code'])
    for f in fields:
        d=master.dropna(subset=[f]).sort_values('Year').drop_duplicates(['Entity','Code'],keep='last').set_index(['Entity','Code'])
        out[f]=d[f];out[f+'_year']=d.Year
    return out.reset_index()
def priorities(master):
    fields=['learning_adjusted_years','no_formal_edu_pct','oos_total_count']; d=latest(master,fields)
    complete=d[fields].notna().all(axis=1); d['available']=d[fields].notna().sum(axis=1)
    d['status']=np.where(complete,'comparable',np.where(d.available>0,'provisional','unavailable'))
    for f in fields:
        x=d[f] if f!='oos_total_count' else np.log10(d[f].clip(lower=1)); lo,hi=x[complete].min(),x[complete].max()
        if not hi>lo: raise ValueError('Degenerate complete cohort')
        v=(x-lo)/(hi-lo);d[f+'_component']=(1-v if f==fields[0] else v).clip(0,1)
    d['score']=d[[f+'_component' for f in fields]].mean(axis=1).mul(100).where(complete)
    return d
def evaluate(master):
    target='learning_adjusted_years'; features=['no_formal_edu_pct','oos_total_count','oos_female_share_pct','primary_ner_female','primary_ner_male','secondary_ner_female','secondary_ner_male','tertiary_ger_female','tertiary_ger_male']
    d=latest(master,[target]+features); d['oos_total_count']=np.log10(d.oos_total_count.clip(lower=1)); eligible=d[features].notna().sum(axis=1)>=3
    train=eligible & d[target].notna(); infer=eligible & d[target].isna(); X=d.loc[train,features]; y=d.loc[train,target]
    # Fixed model, no model selection on evaluation folds. Cross-sectional estimation, not forecasting.
    model=make_pipeline(SimpleImputer(strategy='median',add_indicator=True),StandardScaler(),Ridge(alpha=10))
    cv=KFold(5,shuffle=True,random_state=42); pred=cross_val_predict(model,X,y,cv=cv)
    result=d[['Entity','Code',target,target+'_year']].copy();result['estimatedYears']=np.nan;result['evaluation']='unavailable';result.loc[train,'estimatedYears']=pred;result.loc[train,'evaluation']='out_of_fold'
    model.fit(X,y)
    if infer.any(): result.loc[infer,'estimatedYears']=model.predict(d.loc[infer,features]);result.loc[infer,'evaluation']='unlabelled_inference'
    result['residualYears']=(result[target]-result.estimatedYears).where(train)
    metrics={'model':'Fixed Ridge alpha=10','evaluation':'out_of_fold','n':int(train.sum()),'r2':r2_score(y,pred),'maeYears':mean_absolute_error(y,pred),'rmseYears':float(np.sqrt(mean_squared_error(y,pred)))}
    return result,metrics
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--root',type=Path,required=True);p.add_argument('--output',type=Path,required=True);a=p.parse_args();a.output.mkdir(parents=True,exist_ok=True)
    m=prepare(a.root); pr=priorities(m); pred,metrics=evaluate(m)
    for name,d in [('master_v2',m),('priorities_v2',pr),('predictions_v2',pred)]:d.to_csv(a.output/(name+'.csv'),index=False)
    report={'master_rows':len(m),'priority_status':pr.status.value_counts().to_dict(),'prediction_status':pred.evaluation.value_counts().to_dict(),'metrics':metrics,'raw_sha256':{f.name:hashlib.sha256(f.read_bytes()).hexdigest() for f in sorted(a.root.glob('*.csv')) if f.stem in MAPS}}
    (a.output/'report.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
