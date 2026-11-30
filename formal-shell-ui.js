/* KYD formal workspace chrome. Reads the authenticated UI; never grants access or creates data. */
(()=>{
 'use strict';
 const groups=[
  {id:'work',names:['我的工作','My work','ការងាររបស់ខ្ញុំ'],views:['home','personal','applications','approvals','my-payroll']},
  {id:'people',names:['行政人事','People & administration','បុគ្គលិក និងរដ្ឋបាល'],views:['people','attendance','performance','payroll','documents','changes','training','projects']},
  {id:'business',names:['企業營運','Business operations','ប្រតិបត្តិការអាជីវកម្ម'],views:['overview','finance','engineering','procurement','customers','vendors','files','pms']},
  {id:'settings',names:['管理設定','Administration','ការគ្រប់គ្រង'],views:['settings']}
 ];
 let scope='',trail=[],groupState=new Map(),scheduled=false;
 const translate=(zh,en,km)=>document.documentElement.lang.startsWith('en')?en:document.documentElement.lang.startsWith('km')?km:zh;
 const text=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
 const node=(tag,className,label)=>{const el=document.createElement(tag);if(className)el.className=className;if(label!==undefined)el.textContent=label;return el;};
 const routeOf=hash=>Object.fromEntries(new URLSearchParams(hash.replace(/^#/,'')));
 const canonicalView=view=>({approval:'approvals',project:'engineering',suppliers:'procurement'})[view]||view||'home';
 function context(){
  if(typeof state==='undefined'||!state.session)return null;
  const session=state.session,user=session.user;
  // Scope history to both authenticated identity and the currently authorized company context.
  const company=(session.companies||[]).some(c=>c.code===state.company)?state.company:'';
  return {company,key:JSON.stringify([typeof workspaceAuthEpoch==='undefined'?0:workspaceAuthEpoch,user.id,user.employee_id,user.role,session.companies,session.access,company])};
 }
 function withCompany(hash,company){
  const r=routeOf(hash);if(company)r.company=company;else delete r.company;
  return '#'+new URLSearchParams(r);
 }
 function groupFor(view){return groups.find(g=>g.views.includes(view));}
 function reorganizeNavigation(nav,mobile,current,company){
  if(!nav.dataset.formalGrouped){
   const anchors=[...nav.querySelectorAll('a[href^="#"]')],used=new Set();
   const appendGroup=(group,links)=>{
    if(!links.length)return;
    const details=node('details','nav-group'),summary=node('summary','nav-label',translate(...group.names));
    details.dataset.formalGroup=group.id;
    details.open=links.some(a=>canonicalView(routeOf(a.hash).view)===current)||groupState.get(group.id)===true;
    details.append(summary,...links);nav.append(details);
    links.forEach(a=>used.add(a));
   };
   nav.replaceChildren();
   for(const group of groups)appendGroup(group,anchors.filter(a=>group.views.includes(canonicalView(routeOf(a.hash).view))));
   appendGroup({id:'other',names:['其他功能','Other functions','មុខងារផ្សេងៗ']},anchors.filter(a=>!used.has(a)));
   nav.dataset.formalGrouped='true';
  }
  for(const details of nav.querySelectorAll('[data-formal-group]')){
   const group=groups.find(g=>g.id===details.dataset.formalGroup);
   if(group)text(details.querySelector('summary'),translate(...group.names));
   for(const anchor of details.querySelectorAll('a[href^="#"]'))anchor.setAttribute('href',withCompany(anchor.getAttribute('href'),company));
  }
  // Keep the existing mobile select and its native change handler, including its authorized options.
  if(mobile&&!mobile.dataset.formalGrouped){
   const options=[...mobile.querySelectorAll('option')],selected=mobile.value,used=new Set();
   mobile.replaceChildren();
   for(const group of groups){
    const entries=options.filter(o=>group.views.includes(o.value));if(!entries.length)continue;
    const optgroup=node('optgroup');optgroup.label=translate(...group.names);optgroup.append(...entries);mobile.append(optgroup);entries.forEach(o=>used.add(o));
   }
   mobile.append(...options.filter(o=>!used.has(o)));mobile.value=selected;mobile.dataset.formalGrouped='true';
  }
 }
 function identity(main){
  const mobile=main.querySelector('.mobile-module-nav'),original=main.querySelector('.account-chip');
  if(!mobile||!original)return;
  let copy=mobile.querySelector('.formal-mobile-identity');
  if(!copy){copy=node('div','formal-mobile-identity');mobile.prepend(copy);}
  // Clone only the already rendered user's identity, never employee or payroll data.
  const signature=original.textContent;
  if(copy.dataset.identity!==signature){
   copy.replaceChildren(...[...original.children].map(el=>el.cloneNode(true)));
   copy.dataset.identity=signature;
  }
 }
 function mobilePeopleTable(main,current){
  if(current!=='people')return;
  const table=main.querySelector('.content table');if(!table)return;
  table.classList.add('formal-people-table');
  const labels=[...table.querySelectorAll('thead th')].map(th=>th.textContent.trim());
  for(const row of table.querySelectorAll('tbody tr'))for(const [index,cell] of [...row.cells].entries()){
   if(cell.colSpan===1)cell.dataset.formalLabel=labels[index]||'';
  }
 }
 function routeBar(main,nav,current,company){
  const content=main.querySelector('.content');if(!content)return;
  const hash=withCompany(location.hash||'#view=home',company),r=routeOf(hash);
  const active=[...nav.querySelectorAll('a[href^="#"]')].find(a=>canonicalView(routeOf(a.hash).view)===current);
  if(!trail.length||trail.at(-1)!==hash){
   if(trail.length>1&&trail.at(-2)===hash)trail.pop();else trail.push(hash);
   if(trail.length>50)trail.shift();
  }
  const rootHash=withCompany('#view='+encodeURIComponent(current),company);
  const canReturnToList=Boolean(active)&&(r.detail||r.id||r.tab||r.department||r.filter||r.status);
  const previous=trail.slice(0,-1).reverse().find(h=>{
   const v=canonicalView(routeOf(h).view);
   return [...nav.querySelectorAll('a[href^="#"]')].some(a=>canonicalView(routeOf(a.hash).view)===v);
  });
  let bar=content.querySelector('.formal-routebar');
  if(!bar){bar=node('div','formal-routebar');const crumb=content.querySelector(':scope > .crumb');if(crumb)crumb.replaceWith(bar);else content.prepend(bar);}
  const signature=JSON.stringify([hash,previous,document.documentElement.lang,active?.textContent,content.querySelector('h1')?.textContent]);
  if(bar.dataset.signature===signature)return;
  bar.dataset.signature=signature;bar.replaceChildren();
  const breadcrumb=node('nav','formal-breadcrumb');breadcrumb.setAttribute('aria-label',translate('目前位置','Breadcrumb','ទីតាំងបច្ចុប្បន្ន'));
  const list=node('ol');breadcrumb.append(list);
  const home=[...nav.querySelectorAll('a[href^="#"]')].find(a=>routeOf(a.hash).view==='home');
  if(home){const item=node('li'),link=node('a','',translate('首頁','Home','ទំព័រដើម'));link.href=withCompany('#view=home',company);item.append(link);list.append(item);}
  const group=groupFor(current);if(group){const item=node('li','formal-breadcrumb-group',translate(...group.names));list.append(item);}
  const label=active?.querySelector('span:nth-child(2)')?.textContent||active?.textContent.trim()||content.querySelector('h1')?.textContent||translate('工作頁面','Workspace','ទំព័រការងារ');
  const item=node('li');
  if(canReturnToList){const link=node('a','',label);link.href=rootHash;item.append(link);}else{const value=node('span','',label);value.setAttribute('aria-current','page');item.append(value);}
  list.append(item);
  if(canReturnToList){const detail=node('li','formal-breadcrumb-detail',content.querySelector('h1')?.textContent||translate('明細','Details','ព័ត៌មានលម្អិត'));detail.setAttribute('aria-current','page');list.append(detail);}
  bar.append(breadcrumb);
  if(previous||canReturnToList){
   const back=node('a','formal-back',previous?translate('返回上一頁','Go back','ត្រឡប់ទៅទំព័រមុន'):translate('返回清單','Back to list','ត្រឡប់ទៅបញ្ជី'));
   back.href=previous||rootHash;const icon=node('span','','←');icon.setAttribute('aria-hidden','true');back.prepend(icon);bar.append(back);
  }
 }
 function enhance(){
  scheduled=false;observer.disconnect();
  try{
   document.body.classList.add('kyd-formal');
   const ctx=context(),layout=document.querySelector('#app > .layout');
   if(!ctx){scope='';trail=[];groupState.clear();document.title='KYD ERP｜'+translate('工作平台','Workspace','ប្រព័ន្ធការងារ');return;}
   if(ctx.key!==scope){scope=ctx.key;trail=[];groupState.clear();}
   if(!layout)return;
   const nav=layout.querySelector('.sidebar .nav'),main=layout.querySelector('.main');if(!nav||!main)return;
   const current=canonicalView(routeOf(location.hash).view);
   reorganizeNavigation(nav,main.querySelector('#module'),current,ctx.company);
   identity(main);mobilePeopleTable(main,current);routeBar(main,nav,current,ctx.company);
   const heading=main.querySelector('h1');if(heading)document.title=heading.textContent+'｜KYD ERP';
  }finally{observer.observe(document.querySelector('#app')||document.body,{childList:true,subtree:true});}
 }
 function schedule(){if(scheduled)return;scheduled=true;queueMicrotask(enhance);}
 const observer=new MutationObserver(schedule);
 document.addEventListener('toggle',event=>{const details=event.target;if(details.matches?.('details[data-formal-group]')&&details.isConnected)groupState.set(details.dataset.formalGroup,details.open);},true);
 window.addEventListener('hashchange',schedule);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhance,{once:true});else enhance();
})();
