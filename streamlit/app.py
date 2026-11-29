import os
from pathlib import Path
import pandas as pd
import streamlit as st
from dashboard_data import ROOT, load, tables
from impact import assess

st.set_page_config(page_title='EduPulse 12 | Research',page_icon='📊',layout='wide')
st.title('EduPulse 12')
st.caption('Education evidence for responsible resource planning')
st.caption('Historical education evidence • 2015–2020 • SDG 12 decision support')
path=Path(os.environ.get('EDUPULSE_EXPORT',ROOT/'research-local/education-export.json'))
try:
    data=load(path,ROOT/'contracts/education-export.schema.json')
    entities,obs,priority,pred=tables(data)
except Exception as exc:
    st.error(f'Analytical export unavailable or invalid: {exc}')
    st.info('Generate the A03 export using the commands in streamlit/README.md.')
    st.stop()
st.sidebar.markdown('**Explore the evidence**')
st.sidebar.caption('Choose a section to understand education needs or compare textbook plans.')
page=st.sidebar.radio('Research workspace',['Overview','Exploratory analysis','Country priorities','Model evaluation','SDG 12 impact','Methodology'])
if page=='Overview':
    st.header('Understand education needs')
    st.write('Explore historical education indicators, identify countries with overlapping needs, and compare hypothetical textbook plans. Start with a country or go directly to SDG 12 impact.')
    a,b,c,d=st.columns(4)
    a.metric('Countries / territories',int((entities.entityType=='country_or_territory').sum()))
    b.metric('Country observations',len(obs));c.metric('Comparable priorities',int((priority.status=='comparable').sum()));d.metric('Out-of-fold estimates',int((pred.evaluation=='out_of_fold').sum()))
    st.subheader('Indicator coverage');st.bar_chart(obs.groupby('indicator').entityCode.nunique())
    st.write('Education gaps provide context for resource planning; they do not directly measure material waste.')
elif page=='Exploratory analysis':
    st.header('Explore education indicators')
    st.write('Choose an indicator and countries to compare available historical observations. Missing years are not zero.')
    indicator=st.selectbox('Indicator',sorted(obs.indicator.unique()))
    subset=obs[obs.indicator==indicator]; countries=st.multiselect('Countries',sorted(subset.country.unique()),default=sorted(subset.country.unique())[:3])
    subset=subset[subset.country.isin(countries)]
    st.caption('Units: '+', '.join(sorted(subset.unit.unique())))
    if subset.empty: st.info('Select countries with observations.')
    else:
        st.line_chart(subset.pivot(index='year',columns='country',values='value'))
        st.dataframe(subset[['country','year','value','unit']],hide_index=True)
elif page=='Country priorities':
    st.header('Where education needs overlap')
    st.write('Comparable countries have all three required indicators. Provisional countries have incomplete evidence; unavailable countries have none of the required indicators.')
    cohort=st.radio('Assessment cohort',['comparable','provisional','unavailable'],horizontal=True)
    st.caption('Equal-weight normalized learning deficit, no-formal education share and log out-of-school count. Absolute counts favor larger populations. Incomplete records are not ranked.')
    q=st.text_input('Search country or code'); subset=priority[priority.status==cohort].copy()
    subset=subset[subset.country.str.contains(q,case=False,regex=False)|subset.entityCode.str.contains(q,case=False,regex=False)]
    if cohort=='comparable':
        subset=subset.sort_values('rank');st.bar_chart(subset.head(15).set_index('country').score)
    st.dataframe(subset[['rank','country','score','available','components.learning_deficit_norm','components.no_formal_edu_norm','components.oos_burden_norm']],hide_index=True)
elif page=='Model evaluation':
    st.header('How well does the model estimate learning?')
    st.write('Learning-adjusted years of schooling combines schooling duration and learning outcomes. Held-out estimates are tested on countries excluded from the corresponding training fold.')
    st.dataframe(pd.DataFrame(data['modelMetrics']),hide_index=True)
    oof=pred[pred.evaluation=='out_of_fold'];st.subheader('Held-out observed vs estimated LAYS')
    st.scatter_chart(oof,x='observedYears',y='estimatedYears');st.caption('Residual = observed minus estimated. Not a resource-efficiency measure.')
    st.bar_chart(oof.residualYears.value_counts(bins=10).sort_index().rename_axis('interval').rename('count').reset_index().assign(interval=lambda x:x.interval.astype(str)),x='interval',y='count')
    category=st.selectbox('Evaluation category',sorted(pred.evaluation.unique()));st.dataframe(pred[pred.evaluation==category],hide_index=True)
    st.info('Cross-sectional estimates may use indicators from different historical years; they are not forecasts.')
elif page=='SDG 12 impact':
    st.header('Make a textbook budget go further')
    st.write('Adjust the budget and number of suitable books already available. Compare buying new books, reusing existing books, or combining both.')
    st.subheader('Hypothetical textbook resource scenario')
    stock=st.slider('Suitable reusable textbooks',0,1000,400)
    budget=st.slider('Budget (NGN)',0,3500000,2500000,50000)
    result=assess(1000,1,budget*100,350000,75000,stock)
    a,b,c=st.columns(3)
    a.metric('New-only learners',result['new_only']['learners'])
    b.metric('Mixed learners',result['mixed']['learners'])
    c.metric('Equal-reach savings (NGN)',f"{result['mixed']['equal_reach_savings']/100:,.0f}")
    comparison=pd.DataFrame(result).T.rename(index={'new_only':'New only','reuse_only':'Reuse only','mixed':'Optimized mix'})
    for column in ['cost','remaining','equal_reach_savings']:
        comparison[column]=comparison[column]/100
    comparison=comparison.rename(columns={'cost':'Cost (NGN)','remaining':'Remaining (NGN)','equal_reach_savings':'Equal-reach savings (NGN)','learners':'Learners','new':'New books','reused':'Reused books','unmet':'Unmet learners'})
    st.dataframe(comparison,hide_index=False)
    st.caption('Hypothetical all-in unit costs: new NGN 3,500; reuse NGN 750; target 1,000 learners.')
    sensitivity=pd.DataFrame([{'stock':s,'learners':assess(1000,1,budget*100,350000,75000,s)['mixed']['learners']} for s in range(0,1001,50)])
    st.subheader('How available stock affects learner coverage')
    st.line_chart(sensitivity,x='stock',y='learners',x_label='Suitable reusable books',y_label='Learners supplied')
    st.write('Use the Next.js resource planner to compare new-only and mixed reusable-book scenarios under a stated budget. Report learners supplied, purchases avoided and equal-reach cost savings as hypothetical outcomes.')
    st.warning('No measured waste mass, emissions, procurement or inventory data is present in these datasets. Do not report actual environmental savings.')
else:
    st.write('Methodology version:',data['methodologyVersion']);st.dataframe(pd.DataFrame(data['sources']),hide_index=True)
    st.write('Observed data retain their original years. Complete-cohort priority scores are relative, not probabilities. Ridge estimates use five-fold out-of-fold evaluation; unlabelled inference is not evaluated.')
    st.warning('Source redistribution rights remain pending. Do not publish data or deploy publicly until authorized.')
