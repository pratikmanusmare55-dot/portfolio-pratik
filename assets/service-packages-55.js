(()=>{
const packages=[
[['Quick Clean Excel',1463,100,3,1,0,0,'Remove errors, duplicate entries and unnecessary data from your Excel file.'],['Star Excel Fix',1950,3000,3,2,1,975,'Correct errors and organize your worksheets with consistent formatting.'],['Ultimate Excel',2925,5000,5,3,1,1463,'Clean and format your data, then build pivot tables, dashboards and automations.']],
[['Formula Fix & Setup',1950,100,2,2,1,488,'Fix Airtable formulas and set up clean fields, views and basic links.'],['Airtable Base + Automation',7312,200,3,3,2,975,'Build up to five linked tables with clean data, views and basic automations.'],['Full Workflow Automation',12186,300,'Unlimited',7,4,1950,'Build an Airtable system with advanced linking, dashboards and multi-step automations.']]]

const tiers=['Basic','Standard','Premium'],services=['excel-sheets','airtable-systems'],titles=['Microsoft Excel','Airtable'],checks=['Spreadsheets and dashboards','Airtable and CRM'],money=n=>'$'+(n/92.954692).toFixed(2),days=n=>n+' day'+(n===1?'':'s')
function plan(k,i,rush){
 const [name,base,items,rev,d,fast,extra,desc]=packages[k][i],quick=rush&&!!fast
 const price=money(base+(quick?extra:0)),time=days(quick?fast:d),scope=items.toLocaleString('en-US')+(k?' items':' items cleaned'),details=[scope,rev+' revisions',time+(quick?' fast delivery':' delivery')]
 return {price,time,name,desc,details,fast,extra,quick,label:titles[k]+' · '+tiers[i]+' · '+name}
}
const query=new URLSearchParams(location.search)
const mapping=new Map([
 ['airtable-budget',['airtable-systems','Airtable Budget','Airtable and CRM']],
 ['profit-dashboard',['excel-sheets','Profit Dashboard','Spreadsheets and dashboards']],
 ['mis-reporting',['excel-sheets','MIS Reporting','Spreadsheets and dashboards']],
 ['business-workflow',['workflow-automation','Workflow Automation','Workflow automation']]
])
const source=query.get('from'), project=query.get('project')||source
const info=mapping.get(project)
const onProject=info && location.pathname.endsWith('/'+info[0]+'.html')
const inForm=info && (source===info[0]||source===project)
if(onProject){
 for(const link of document.querySelectorAll('a[href^="inquiry.html"]')){
   const dest=new URL(link.href)
   dest.searchParams.set('from',info[0])
   dest.searchParams.set('project',project)
   if(!dest.hash)dest.hash='form'
   link.href=dest.href
 }
}
const host=document.getElementById('service-pricing')
if(host){
 const k=services.indexOf(host.dataset.service)
 packages[k].forEach((p,i)=>{
 const article=document.createElement('article'),item=plan(k,i,false)
 article.innerHTML='<div class="sp-cost"><span>'+tiers[i]+'</span><div><b aria-live="polite"></b> / project</div></div><h3>'+item.name+'</h3><p>'+item.desc+'</p><ul></ul>'+(item.fast?'<label><input type="checkbox"> Fast delivery · '+days(item.fast)+' (+'+money(item.extra)+')</label>':'<label>Fastest delivery included</label>')+'<a>Choose '+tiers[i]+'</a>'
 const input=article.querySelector('input')
 function refresh(){
 const pack=plan(k,i,input?.checked)
 article.querySelector('b').textContent=pack.price
 article.querySelector('ul').innerHTML=pack.details.map(t=>'<li>'+t+'</li>').join('')
 article.querySelector('a').href='inquiry.html?from='+services[k]+(onProject?'&project='+project:'')+'&package='+tiers[i].toLowerCase()+(pack.quick?'&delivery=fast':'')+'#form'
 }
 input?.addEventListener('change',refresh);refresh();host.querySelector('.sp-grid').append(article)
 })
 return
}
const form=document.getElementById('form'),params=new URLSearchParams(location.search),k=services.indexOf(params.get('from')),i=tiers.findIndex(t=>t.toLowerCase()===params.get('package'))
if(!form)return
if(inForm && (k<0||i<0)){
 const check=[...form.querySelectorAll('[name=interest]')].find(c=>c.value===info[2])
 if(check){check.checked=true;check.dispatchEvent(new Event('change',{bubbles:true}))}
 const field=document.getElementById('requirements')
 if(!field.value)field.value='Project: '+info[1]+'\n\n'
 return
}
if(k<0||i<0)return
const p=plan(k,i,params.get('delivery')==='fast'),el=id=>document.getElementById(id)
const interest=[...form.querySelectorAll('[name=interest]')].find(c=>c.value===checks[k])
if(interest){interest.checked=true;interest.dispatchEvent(new Event('change',{bubbles:true}))}
if(inForm)p.label=info[1]+' · '+p.label
el('origin-label').hidden=false
el('origin-label').textContent=p.label+' · '+p.price+' USD · '+p.time+(p.quick?' fast delivery':' delivery')
const req=el('requirements'),summary=[p.label+' — '+p.price+' USD',p.desc,p.details.join(' · ')].join('\n')
if(!req.value)req.value=summary+'\n\n'
el('budget-country').value='US:USD'
el('budget-country').dispatchEvent(new Event('change',{bubbles:true}))
el('budget').value=p.price.slice(1)
el('budget').dispatchEvent(new Event('input',{bubbles:true}))
el('budget').closest('details').open=true
if(!el('timeline').value)el('timeline').value='Within 1 week'
})()