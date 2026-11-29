import os
from pathlib import Path
import pandas as pd
import altair as alt
import streamlit as st
from dashboard_data import ROOT, load, tables
from impact import assess

INDICATORS = {
    "learning_adjusted_years": "Learning-adjusted years of schooling",
    "no_formal_edu_pct": "Population with no formal education",
    "some_formal_edu_pct": "Population with some formal education",
    "oos_total_count": "Out-of-school children (total)",
    "oos_male_count": "Out-of-school boys",
    "oos_female_count": "Out-of-school girls",
    "oos_female_share_pct": "Girls as a share of out-of-school children",
    "primary_ner_female": "Primary net enrolment (female)",
    "primary_ner_male": "Primary net enrolment (male)",
    "primary_gender_gap_pp": "Primary enrolment gender gap",
    "secondary_ner_female": "Secondary net enrolment (female)",
    "secondary_ner_male": "Secondary net enrolment (male)",
    "secondary_gender_gap_pp": "Secondary enrolment gender gap",
    "tertiary_ger_female": "Tertiary gross enrolment (female)",
    "tertiary_ger_male": "Tertiary gross enrolment (male)",
    "tertiary_gender_gap_pp": "Tertiary enrolment gender gap"
}

st.set_page_config(page_title='EduPulse 12 | Research',page_icon='📊',layout='wide')
st.title('EduPulse 12')
st.caption('Education evidence for responsible resource planning')
st.caption('Historical education evidence • 2015–2020 • SDG 12 decision support')
path=Path(os.environ.get('EDUPULSE_EXPORT',ROOT/'research-local/education-export.json'))
@st.cache_data
def cached_export(path, modified, schema_modified):
    return load(path,ROOT/'contracts/education-export.schema.json')
try:
    data=cached_export(path,path.stat().st_mtime_ns,(ROOT/'contracts/education-export.schema.json').stat().st_mtime_ns)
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
    st.subheader('How much evidence is available?')
    coverage=obs.groupby('indicator').entityCode.nunique().rename('countries').reset_index()
    coverage['indicator']=coverage.indicator.map(INDICATORS)
    st.altair_chart(alt.Chart(coverage).mark_bar().encode(x=alt.X('countries:Q',title='Countries and territories'),y=alt.Y('indicator:N',sort='-x',title=None),tooltip=['indicator','countries']))
    st.caption('Counts represent available observations, not the severity of education needs.')
    st.write('Education gaps provide context for resource planning; they do not directly measure material waste.')
elif page=='Exploratory analysis':
    st.header('Explore education indicators')
    st.write('Choose an indicator and countries to compare available historical observations. Missing years are not zero.')
    indicator=st.selectbox('Indicator',sorted(obs.indicator.unique()),format_func=lambda x: INDICATORS[x])
    subset=obs[obs.indicator==indicator]; countries=st.multiselect('Countries',sorted(subset.country.unique()),default=sorted(subset.country.unique())[:3])
    years=sorted(int(y) for y in subset.year.dropna().unique())
    selected_years=st.multiselect('Observation years',years,default=years,key='years_'+indicator)
    subset=subset[subset.country.isin(countries)&subset.year.isin(selected_years)].copy()
    subset['Source']=subset.sourceId.map({s['id']:s['title'] for s in data['sources']})
    if not subset.empty: st.caption('Units: '+', '.join(sorted(subset.unit.unique())))
    if subset.empty: st.info('No observations match your selection. Choose at least one country and observation year, or try another indicator.')
    else:
        st.altair_chart(alt.Chart(subset).mark_point(filled=True,size=70).encode(x=alt.X('year:O',title='Observation year'),y=alt.Y('value:Q',title=', '.join(sorted(subset.unit.unique()))),color=alt.Color('country:N',title='Country'),tooltip=['country','year','value','unit','Source']))
        st.caption('Each point is a recorded observation; gaps are not interpolated.')
        st.dataframe(subset[['country','year','value','unit','Source']],hide_index=True)
elif page=='Country priorities':
    st.header('Where education needs overlap')
    st.write('Comparable countries have all three required indicators. Provisional countries have incomplete evidence; unavailable countries have none of the required indicators.')
    cohort=st.radio('Assessment cohort',['comparable','provisional','unavailable'],horizontal=True)
    st.caption('Equal-weight normalized learning deficit, no-formal education share and log out-of-school count. Absolute counts favor larger populations. Incomplete records are not ranked.')
    q=st.text_input('Search country or code'); subset=priority[priority.status==cohort].copy()
    subset=subset[subset.country.str.contains(q,case=False,regex=False)|subset.entityCode.str.contains(q,case=False,regex=False)]
    if cohort=='comparable' and not subset.empty:
        subset=subset.sort_values('rank')
        st.altair_chart(alt.Chart(subset.head(15)).mark_bar().encode(x=alt.X('score:Q',scale=alt.Scale(domain=[0,100]),title='Relative priority score (0–100)'),y=alt.Y('country:N',sort='-x',title=None),tooltip=['country','rank','score']))
    if subset.empty: st.info('No matching countries in this evidence group.')
    st.dataframe(subset[['rank','country','score','available','components.learning_deficit_norm','components.no_formal_edu_norm','components.oos_burden_norm']],hide_index=True)
elif page=='Model evaluation':
    st.header('How well does the model estimate learning?')
    st.write('Learning-adjusted years of schooling combines schooling duration and learning outcomes. Held-out estimates are tested on countries excluded from the corresponding training fold.')
    st.caption('MAE: average absolute estimation error. RMSE: error measure that gives larger errors more weight. R²: performance relative to a mean-based baseline, not percentage accuracy.')
    st.dataframe(pd.DataFrame(data['modelMetrics']).rename(columns={'model':'Model','r2':'R²','maeYears':'MAE (years)','rmseYears':'RMSE (years)','evaluation':'Evaluation method'}),hide_index=True)
    oof=pred[pred.evaluation=='out_of_fold'];st.subheader('Held-out observed vs estimated LAYS')
    st.caption(f'{len(oof)} countries with held-out estimates.')
    lower=min(0,float(oof.observedYears.min()),float(oof.estimatedYears.min()))
    limit=max(float(oof.observedYears.max()),float(oof.estimatedYears.max()),1)
    diagonal=pd.DataFrame({'observedYears':[lower,limit],'estimatedYears':[lower,limit]})
    axes={'x':alt.X('observedYears:Q',title='Observed learning-adjusted years',scale=alt.Scale(domain=[lower,limit])),'y':alt.Y('estimatedYears:Q',title='Estimated learning-adjusted years',scale=alt.Scale(domain=[lower,limit]))}
    points=alt.Chart(oof).mark_circle(size=60,opacity=.7).encode(**axes,tooltip=['country','observedYears','estimatedYears','residualYears'])
    line=alt.Chart(diagonal).mark_line(color='#666666',strokeDash=[5,4]).encode(**axes)
    st.altair_chart((line+points).properties(height=340))
    st.caption('The dashed line represents perfect agreement; points farther away have larger estimation errors.')
    st.caption('Residual = observed minus estimated. Not a resource-efficiency measure.')
    st.subheader('Distribution of estimation errors')
    st.altair_chart(alt.Chart(oof).mark_bar().encode(x=alt.X('residualYears:Q',bin=alt.Bin(maxbins=12),title='Observed minus estimated years'),y=alt.Y('count():Q',title='Countries'),tooltip=[alt.Tooltip('count():Q',title='Countries')]))
    category=st.selectbox('Evaluation category',sorted(pred.evaluation.unique()));st.dataframe(pred[pred.evaluation==category],hide_index=True)
    st.info('Cross-sectional estimates may use indicators from different historical years; they are not forecasts.')
elif page=='SDG 12 impact':
    st.header('Make a textbook budget go further')
    st.write('Adjust the budget and number of suitable books already available. Compare buying new books, reusing existing books, or combining both.')
    st.subheader('Hypothetical textbook resource scenario')
    defaults={'learners':1000,'books':1,'budget':2500000,'new_cost':3500,'reuse_cost':750,'stock':400}
    def reset_scenario():
        for key,value in defaults.items():
            st.session_state['scenario_'+key]=value
    st.button('Reset example',on_click=reset_scenario)
    for key,value in defaults.items():
        st.session_state.setdefault('scenario_'+key,value)
    a,b=st.columns(2)
    learners=a.number_input('Target learners',0,1000000,step=1,key='scenario_learners')
    books=b.number_input('Books per learner',1,100,step=1,key='scenario_books')
    budget=a.number_input('Budget (NGN)',0,1000000000,step=1000,key='scenario_budget')
    stock=b.number_input('Suitable reusable textbooks',0,100000000,step=1,key='scenario_stock')
    new_cost=a.number_input('New textbook cost (NGN)',1,1000000,step=1,key='scenario_new_cost')
    reuse_cost=b.number_input('Reuse preparation and distribution cost (NGN)',0,1000000,step=1,key='scenario_reuse_cost')
    result=assess(learners,books,budget*100,new_cost*100,reuse_cost*100,stock)
    a,b,c=st.columns(3)
    a.metric('New-only learners',result['new_only']['learners'])
    b.metric('Mixed learners',result['mixed']['learners'])
    c.metric('Equal-reach savings (NGN)',f"{result['mixed']['equal_reach_savings']/100:,.0f}")
    comparison=pd.DataFrame(result).T.rename(index={'new_only':'New only','reuse_only':'Reuse only','mixed':'Optimized mix'})
    for column in ['cost','remaining','equal_reach_savings']:
        comparison[column]=comparison[column]/100
    comparison=comparison.rename(columns={'cost':'Cost (NGN)','remaining':'Remaining (NGN)','equal_reach_savings':'Equal-reach savings (NGN)','learners':'Learners','new':'New books','reused':'Reused books','unmet':'Unmet learners'})
    st.subheader('Compare the three strategies')
    plot=comparison.reset_index().rename(columns={'index':'Strategy'})
    st.altair_chart(alt.Chart(plot).mark_bar().encode(x=alt.X('Learners:Q',scale=alt.Scale(domain=[0,max(1,learners)]),title='Learners supplied'),y=alt.Y('Strategy:N',sort=['New only','Reuse only','Optimized mix'],title=None),tooltip=['Strategy','Learners','Unmet learners','New books','Reused books']))
    mixed=result['mixed']
    extra=mixed['learners']-result['new_only']['learners']
    if learners==0:
        st.info('No learners need books in this scenario.')
    else:
        st.write(f"The optimized plan supplies {mixed['learners']:,} of {learners:,} learners, using {mixed['new']:,} new and {mixed['reused']:,} reusable books. It reaches {extra:,} additional learners compared with buying new only.")
        st.caption('The optimizer first maximizes complete textbook kits, then minimizes cost, and favors reuse when costs tie.')
        if mixed['unmet']:
            st.info(f"{mixed['unmet']:,} learners still need complete kits under these assumptions.")
    st.subheader('Textbooks purchased and reused')
    allocation=plot.melt(id_vars=['Strategy'],value_vars=['New books','Reused books'],var_name='Book type',value_name='Books')
    st.altair_chart(alt.Chart(allocation).mark_bar().encode(x=alt.X('Books:Q',title='Textbooks supplied'),y=alt.Y('Strategy:N',sort=['New only','Reuse only','Optimized mix'],title=None),color=alt.Color('Book type:N',scale=alt.Scale(domain=['New books','Reused books'],range=['#64748B','#176B53'])),tooltip=['Strategy','Book type','Books']))
    st.subheader('Cost and coverage')
    st.altair_chart(alt.Chart(plot).mark_bar().encode(x=alt.X('Cost (NGN):Q',title='Total cost (NGN)'),y=alt.Y('Strategy:N',sort=['New only','Reuse only','Optimized mix'],title=None),tooltip=['Strategy','Cost (NGN)','Learners']))
    st.caption('Lower spending alone does not mean a better strategy: compare the number of learners supplied.')
    st.dataframe(comparison,hide_index=False)
    st.download_button('Download scenario comparison (CSV)',comparison.assign(**{'Target learners':learners,'Books per learner':books,'Budget (NGN)':budget,'New unit cost (NGN)':new_cost,'Reuse unit cost (NGN)':reuse_cost,'Suitable stock':stock,'Scenario type':'Hypothetical'}).to_csv().encode('utf-8'),file_name='edupulse-hypothetical-scenario.csv',mime='text/csv')
    st.caption('Savings compare the same number of supplied learners against buying all their books new, not against a different coverage level.')
    st.caption(f'Hypothetical scenario: {learners:,} learners, {books} books each; new NGN {new_cost:,}, reuse NGN {reuse_cost:,}.')
    sensitivity=pd.DataFrame([{'stock':s,'learners':assess(learners,books,budget*100,new_cost*100,reuse_cost*100,s)['mixed']['learners']} for s in sorted({i*learners*books//20 for i in range(21)})])
    budget_curve=pd.DataFrame([{'budget':b,'learners':assess(learners,books,b*100,new_cost*100,reuse_cost*100,stock)['mixed']['learners']} for b in sorted({i*max(budget,learners*books*new_cost)//20 for i in range(21)})])
    st.subheader('How budget affects learner coverage')
    st.line_chart(budget_curve,x='budget',y='learners',x_label='Budget (NGN)',y_label='Learners supplied')
    st.subheader('How available stock affects learner coverage')
    st.line_chart(sensitivity,x='stock',y='learners',x_label='Suitable reusable books',y_label='Learners supplied')
    st.write('Suitable reused books represent avoided new purchases at the same learner coverage. This is a hypothetical resource-consumption proxy, not measured waste reduction.')
    st.warning('No measured waste mass, emissions, procurement or inventory data is present in these datasets. Do not report actual environmental savings.')
else:
    st.header('How the evidence was produced')
    st.write('Methodology version:',data['methodologyVersion']);st.dataframe(pd.DataFrame(data['sources']),hide_index=True)
    st.write('Observed data retain their original years. Complete-cohort priority scores are relative, not probabilities. Ridge estimates use five-fold out-of-fold evaluation; unlabelled inference is not evaluated.')
    with st.expander('Research methods and limitations'):
        st.markdown('The priority score combines three equally weighted indicators normalized within the complete cohort. Missing indicators prevent comparable ranking. The fixed Ridge model uses median imputation and scaling within five training folds. Historical feature years may differ. The textbook planner maximizes complete learner kits, then minimizes cost, then favors reuse when costs tie.')
        st.markdown('[Research methodology](https://github.com/SAHEED2010/edupulse-12/blob/main/docs/A03_RESEARCH_V2.md) · [Model card](https://github.com/SAHEED2010/edupulse-12/blob/main/docs/MODEL_CARD.md) · [Resource planner](https://github.com/SAHEED2010/edupulse-12/blob/main/docs/RESOURCE_PLANNER.md)')
    st.warning('Source redistribution rights remain pending. Do not publish data or deploy publicly until authorized.')
