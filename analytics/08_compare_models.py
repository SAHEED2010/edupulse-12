"""Compare fixed models on identical country rows and folds, not a model-selection claim."""
import argparse,json,importlib
from pathlib import Path
import numpy as np
from sklearn.ensemble import RandomForestRegressor,GradientBoostingRegressor
from sklearn.dummy import DummyRegressor
from sklearn.model_selection import KFold,cross_val_predict
from sklearn.metrics import r2_score,mean_absolute_error,mean_squared_error
m=importlib.import_module('06_reproduce_and_evaluate')
def compare(master):
    target='learning_adjusted_years'; features=['no_formal_edu_pct','oos_total_count','oos_female_share_pct','primary_ner_female','primary_ner_male','secondary_ner_female','secondary_ner_male','tertiary_ger_female','tertiary_ger_male']
    d=m.latest(master,[target]+features); d['oos_total_count']=np.log10(d.oos_total_count.clip(lower=1)); d=d[d[target].notna() & (d[features].notna().sum(axis=1)>=3)]; X=d[features]; y=d[target]
    folds=list(KFold(5,shuffle=True,random_state=42).split(X)); results=[]
    for name,est in [('Mean baseline',DummyRegressor()),('Ridge alpha=10',m.Ridge(alpha=10)),('Random forest fixed',RandomForestRegressor(n_estimators=200,min_samples_leaf=3,random_state=42,n_jobs=1)),('Gradient boosting fixed',GradientBoostingRegressor(random_state=42))]:
        model=m.make_pipeline(m.SimpleImputer(strategy='median',add_indicator=True),m.StandardScaler(),est); pred=cross_val_predict(model,X,y,cv=folds); results.append(dict(model=name,n=len(y),r2=r2_score(y,pred),mae=mean_absolute_error(y,pred),rmse=float(np.sqrt(mean_squared_error(y,pred)))))
    return results
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--raw',type=Path,required=True);a=p.parse_args();print(json.dumps(compare(m.prepare(a.raw)),indent=2))
