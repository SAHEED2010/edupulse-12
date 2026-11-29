"""Package the fixed A03 model; load only trusted local joblib artifacts."""
import argparse, hashlib, importlib, json, platform
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
import sklearn
from sklearn.pipeline import make_pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge
research=importlib.import_module('06_reproduce_and_evaluate')
FEATURES=['no_formal_edu_pct','oos_total_count','oos_female_share_pct','primary_ner_female','primary_ner_male','secondary_ner_female','secondary_ner_male','tertiary_ger_female','tertiary_ger_male']
TARGET='learning_adjusted_years'
def digest(path): return hashlib.sha256(path.read_bytes()).hexdigest()
def package(raw,output):
    output.mkdir(parents=True,exist_ok=True)
    master=research.prepare(raw)
    d=research.latest(master,[TARGET]+FEATURES)
    d['oos_total_count']=np.log10(d.oos_total_count.clip(lower=1))
    eligible=d[FEATURES].notna().sum(axis=1)>=3
    train=eligible & d[TARGET].notna()
    X=d.loc[train,FEATURES]; y=d.loc[train,TARGET]
    model=make_pipeline(SimpleImputer(strategy='median',add_indicator=True),StandardScaler(),Ridge(alpha=10)).fit(X,y)
    artifact=output/'model.joblib'
    joblib.dump(model,artifact)
    loaded=joblib.load(artifact)
    np.testing.assert_allclose(model.predict(X),loaded.predict(X),rtol=0,atol=1e-12)
    predictions,metrics=research.evaluate(master)
    infer=eligible & d[TARGET].isna()
    if infer.any():
        np.testing.assert_allclose(loaded.predict(d.loc[infer,FEATURES]),predictions.loc[infer,'estimatedYears'],rtol=0,atol=1e-12)
    metadata={'methodologyVersion':'research-v2-candidate','model':'Ridge','alpha':10,'features':FEATURES,'target':TARGET,'feature_transform':{'oos_total_count':'log10(max(count,1)) before pipeline'},'minimum_available_features':3,'training_count':int(train.sum()),'inference_count':int(infer.sum()),'training_years':[2015,2020],'raw_sha256':{name+'.csv':digest(raw/(name+'.csv')) for name in sorted(research.MAPS)},'artifact_sha256':digest(artifact),'versions':{'python':platform.python_version(),'numpy':np.__version__,'pandas':pd.__version__,'scikit-learn':sklearn.__version__,'joblib':joblib.__version__},'evaluation':'Separate five-fold OOF; full-fit model is not evaluated on its training rows.'}
    (output/'model_metadata.json').write_text(json.dumps(metadata,indent=2)+'\n')
    (output/'evaluation_metrics.json').write_text(json.dumps(metrics,indent=2)+'\n')
    return metadata
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--raw',type=Path,required=True);p.add_argument('--output',type=Path,required=True);a=p.parse_args();print(json.dumps(package(a.raw,a.output),indent=2))
