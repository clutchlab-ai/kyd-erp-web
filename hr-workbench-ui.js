// Monthly reviews and leave balances are loaded for one authorized company and month at a time.
const hrWorkText={
 overview:['人事月份核對','Monthly HR review','ការផ្ទៀងផ្ទាត់ប្រចាំខែរបស់ធនធានមនុស្ស'],
 balance:['我的年假餘額','My annual leave','សមតុល្យច្បាប់ប្រចាំឆ្នាំរបស់ខ្ញុំ'],
 month:['月份','Month','ខែ'],company:['任職公司','Employer','ក្រុមហ៊ុននិយោជក'],department:['部門','Department','ផ្នែក'],
 all:['全部部門','All departments','គ្រប់ផ្នែក'],person:['員工／部門','Employee / department','បុគ្គលិក / ផ្នែក'],
 docs:['證件','Documents','ឯកសារ'],approved:['已休時數','Approved leave hours','ម៉ោងឈប់ដែលបានអនុម័ត'],
 pending:['假勤待審','Pending requests','សំណើកំពុងរង់ចាំ'],clock:['打卡時數','Clocked hours','ម៉ោងដែលបានចុះវត្តមាន'],
 exceptions:['考勤待查','Attendance issues','បញ្ហាវត្តមាន'],available:['可用年假','Available annual leave','ច្បាប់ប្រចាំឆ្នាំដែលអាចប្រើបាន'],
 status:['核對狀態','Review status','ស្ថានភាពផ្ទៀងផ្ទាត់'],action:['操作','Actions','សកម្មភាព'],check:['核對','Review','ផ្ទៀងផ្ទាត់'],
 unchecked:['尚未核對','Not reviewed','មិនទាន់ផ្ទៀងផ្ទាត់'],changed:['資料更新，請重核','Changed since review','ទិន្នន័យបានផ្លាស់ប្តូរ សូមពិនិត្យម្ដងទៀត'],
 followup:['待補正','Needs correction','ត្រូវកែតម្រូវ'],checked:['已核對','Reviewed','បានផ្ទៀងផ្ទាត់'],
 unconfirmed:['待確認','Awaiting confirmation','រង់ចាំការបញ្ជាក់'],amounts:['年假期初與調整','Opening balance & adjustments','សមតុល្យដើមគ្រា និងការកែតម្រូវ'],
 settings:['公司年假規則','Company leave policy','គោលការណ៍ច្បាប់ប្រចាំឆ្នាំរបស់ក្រុមហ៊ុន'],opening:['期初時數','Opening hours','ម៉ោងដើមគ្រា'],
 accrued:['累計新增','Accrued hours','ម៉ោងដែលប្រមូលបាន'],used:['累計已休','Leave used','ម៉ោងដែលបានឈប់'],
 reserved:['累計待審','Pending hours','ម៉ោងកំពុងរង់ចាំ'],adjust:['調整時數','Adjustment hours','ម៉ោងកែតម្រូវ'],
 projected:['所選月份結餘','Balance at selected month','សមតុល្យប្រចាំខែដែលបានជ្រើស'],annual:['年度可用（含已送件）','Available for requests this year','សមតុល្យសម្រាប់សំណើប្រចាំឆ្នាំ'],
 policyHours:['每日時數','Hours per day','ម៉ោងក្នុងមួយថ្ងៃ'],days:['每月累計天數','Days earned per month','ថ្ងៃបូកបន្ថែមក្នុងមួយខែ'],
 cutoff:['累計至','Accrue through','បូកបន្ថែមដល់ខែ'],start:['期初月份','Opening month','ខែដើមគ្រា'],
 reserve:['待審年假是否預留','Reserve pending leave','បម្រុងច្បាប់ដែលកំពុងរង់ចាំ'],yes:['預留','Reserve','បម្រុង'],no:['不預留','Do not reserve','មិនបម្រុង'],
 reason:['依據與說明','Basis and reason','មូលដ្ឋាន និងហេតុផល'],effect:['請填寫已確認的公司規則與員工期初，未設定前無法計算可用時數。','Confirm the company policy and employee opening balance to calculate available hours.','សូមបញ្ជាក់គោលការណ៍ក្រុមហ៊ុន និងសមតុល្យដើមគ្រារបស់បុគ្គលិក ដើម្បីគណនាម៉ោងដែលអាចប្រើបាន។'],
 saved:['已儲存','Saved','បានរក្សាទុក'],read:['讀取中','Loading','កំពុងផ្ទុក'],retry:['重新讀取','Reload','ផ្ទុកម្តងទៀត'],
 soon:['30 天內到期','Expires within 30 days','ផុតកំណត់ក្នុង ៣០ ថ្ងៃ'],registered:['已登錄','Registered','បានចុះបញ្ជី'],expired:['已到期','Expired','ផុតកំណត់'],renew:['待補／續辦','Pending / renewing','រង់ចាំ / បន្តសុពលភាព'],private:['未授權','Restricted','គ្មានសិទ្ធិ'],note:['核對說明','Review note','កំណត់សម្គាល់'],
 forms:['假勤申請','Leave and attendance requests','សំណើច្បាប់ និងវត្តមាន'],before:['月初','Start of month','ដើមខែ'],plus:['本月新增','Month accrual','បូកបន្ថែមក្នុងខែ'],delta:['本月調整','Month adjustments','កែតម្រូវក្នុងខែ'],taken:['本月已休','Used this month','ប្រើក្នុងខែ'],awaiting:['本月待審','Pending this month','រង់ចាំក្នុងខែ'],end:['月末','Month end','ចុងខែ']
};
const hrW=k=>L(...hrWorkText[k]);
let hrWorkCache=null;
function clearHRWorkbench(){hrWorkCache=null}
function hrBalanceLink(){return state.session?.access?.hrWorkbench?.ownCompany?`<a class="button" href="${href('personal',{tab:'balance'})}">${hrW('balance')}</a>`:''}
function hrCurrentMonth(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Phnom_Penh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).slice(0,7)}
function hrWorkPeriod(){const m=route().month;return /^\d{4}-(0[1-9]|1[0-2])$/.test(m||'')?m:hrCurrentMonth()}
function hrLoad(endpoint,company,month){
 const key=JSON.stringify([workspaceAuthEpoch,generation,endpoint,company,month]);
 if(hrWorkCache?.key!==key){
  const entry={key,company,month};hrWorkCache=entry;
  api('hrwork/'+endpoint,{company,month}).then(data=>{if(hrWorkCache===entry){entry.data=data;render()}}).catch(e=>{if(hrWorkCache===entry){entry.error=e.message;render()}});
 }
 return hrWorkCache;
}
function hrLoadMessage(c){return c.error?`<p role="alert">${esc(c.error)} <button data-hr-act="reload">${hrW('retry')}</button></p>`:`<p role="status">${hrW('read')}…</p>`}
function hrMonthFilter(month){return `<label>${hrW('month')}<input data-hr-filter="month" type="month" value="${esc(month)}" required></label>`}
function hrVal(n){return n==null?hrW('unconfirmed'):esc(n)+' h'}
function hrPersonalBalance(){
 const c=state.session?.access?.hrWorkbench?.ownCompany,m=hrWorkPeriod();
 let html=title(hrW('balance'),' ',`<a class="button" href="${href('personal')}">${hrW('forms')}</a>`);
 if(!c)return html+hrW('private');
 const cache=hrLoad('balance',c,m);html+=`<div class="toolbar">${hrMonthFilter(m)}</div>`;
 if(!cache.data)return html+hrLoadMessage(cache);
 const b=cache.data.ledger,y=cache.data.yearLedger;
 if(!b?.configured)return html+`<p class="notice">${hrW('unconfirmed')} · ${hrW('effect')}</p>`;
 const items=[['before',b.monthOpening],['plus',b.monthAccrual],['delta',b.monthAdjustment],['taken',b.monthUsed],['awaiting',b.monthReserved],['end',b.closing],['projected',b.available],['annual',y.available]];
 return html+`<div class="grid">${items.map(([k,n])=>`<div class="card"><small>${hrW(k)}</small><h2>${hrVal(n)}</h2></div>`).join('')}</div><p>${hrW('cutoff')} ${esc(b.accruedThrough)} · ${hrW('reserve')} · ${hrW(b.reservePending?'yes':'no')}</p>`;
}
function hrMonthlyView(){
 const access=state.session?.access?.hrWorkbench,allowed=access?.companies||[],c=state.company||allowed[0]?.code,m=hrWorkPeriod();
 let html=title(hrW('overview'));
 if(!allowed.some(x=>x.code===c))return html+hrW('private');
 const cache=hrLoad('month',c,m),rows=cache.data?.rows||[],department=route().department||'';
 const opts=(xs,key)=>xs.map(([k,n])=>`<option value="${esc(k)}" ${key===k?'selected':''}>${esc(n)}</option>`).join('');
 const deps=[...new Set(rows.map(x=>x.department).filter(Boolean))].sort();
 html+=`<div class="toolbar"><label>${hrW('company')}<select data-hr-filter="company">${opts(allowed.map(x=>[x.code,companyName(x.code)]),c)}</select></label>${hrMonthFilter(m)}<label>${hrW('department')}<select data-hr-filter="department">${opts([['',hrW('all')],...deps.map(d=>[d,d])],department)}</select></label></div>`;
 if(!cache.data)return html+hrLoadMessage(cache);
 const data=cache.data,act=(k,id,t)=>`<button data-hr-act="${k}" data-employee="${esc(id)}">${hrW(t||k)}</button>`;
 if(data.configure)html+=`<div class="toolbar">${act('settings','')}<span>${data.policy?hrW('cutoff')+' '+esc(data.policy.accruedThrough):hrW('unconfirmed')}</span></div>`;
 const doc=d=>d?[['registered',d.registered],['expired',d.expired],['soon',d.soon],['renew',d.awaiting]].map(([k,v])=>hrW(k)+' '+esc(v)).join(' · '):hrW('private');
 const visible=rows.filter(x=>!department||x.department===department);
 const balance=b=>b?.configured?`<details><summary>${hrVal(b.available)}</summary><dl>${[['before',b.monthOpening],['plus',b.monthAccrual],['delta',b.monthAdjustment],['taken',b.monthUsed],['awaiting',b.monthReserved],['end',b.closing]].map(([k,n])=>`<dt>${hrW(k)}</dt><dd>${hrVal(n)}</dd>`).join('')}</dl></details>`:hrW('unconfirmed');
 const actions=x=>`<div class="button-row">${data.canCheck?act('check',x.employeeId):''}${data.configure?act('amounts',x.employeeId):''}</div>`;
 const desktop=table(['person','docs','approved','pending','clock','exceptions','available','status','action'].map(hrW),visible.map(x=>`<tr><td>${esc(x.name)}<small>${esc(x.department)} · ${esc(x.employeeId)}</small></td><td>${doc(x.documents)}</td><td>${hrVal(x.approvedLeaveHours)}</td><td>${esc(x.pendingRequests)}</td><td>${hrVal(x.recordedHours)}</td><td>${esc(x.attendanceIssues)}</td><td>${balance(x.ledger)}</td><td>${hrW(x.checkStatus)}<small>${esc(x.note)}</small></td><td>${actions(x)}</td></tr>`));
 const mobile=visible.map(x=>`<article class="card"><span class="badge">${hrW(x.checkStatus)}</span><h3>${esc(x.name)}</h3><p>${esc(x.department)} · ${esc(x.employeeId)}</p><p>${hrW('docs')} · ${doc(x.documents)}</p><p>${hrW('approved')} · ${hrVal(x.approvedLeaveHours)}<br>${hrW('pending')} · ${x.pendingRequests}<br>${hrW('clock')} · ${hrVal(x.recordedHours)}<br>${hrW('exceptions')} · ${x.attendanceIssues}</p><strong>${hrW('available')}</strong>${balance(x.ledger)}<p>${esc(x.note)}</p>${actions(x)}</article>`).join('');
 return html+`<div class="workflow-list">${desktop}<div class="wf-mobile-list">${mobile||`<p>${t('找不到資料')}</p>`}</div></div>`;
}
function hrWorkForm(kind,id){
 const c=hrWorkCache,d=c?.data;if(!d)return;
 const p=d.rows.find(x=>x.employeeId===id),policy=d.policy||{},open=p?.opening||{};
 const f=(k,n,v,a)=>input(hrW(k),n,v??'',a),reason=f('reason','reason','','maxlength="500" required');
 const year=c.month.slice(0,4),monthRange='type="month" min="'+year+'-01" max="'+year+'-12" required';
 const form=(path,inner,revision)=>`<form class="form" data-hr-form="${path}" data-company="${esc(c.company)}" data-month="${esc(c.month)}" data-employee="${esc(id)}" data-revision="${revision||0}" data-fingerprint="${esc(p?.fingerprint||'')}">${inner}${formEnd()}`;
 let inner='';
 if(kind==='settings'&&d.configure)inner=form('policy',f('policyHours','hoursPerDay',policy.hoursPerDay,'type="number" step=".01" min=".01" max="24" required')+f('days','monthlyDays',policy.monthlyDays,'type="number" step=".01" min="0" max="31" required')+f('cutoff','accruedThrough',policy.accruedThrough,'type="month" min="'+(+year-1)+'-12" max="'+year+'-12" required')+selectField(hrW('reserve'),'reservePending',[['yes',hrW('yes')],['no',hrW('no')]],policy.reservePending==null?'':policy.reservePending?'yes':'no',true)+reason,policy.revision);
 if(kind==='check'&&d.canCheck&&p)inner=form('check',`<p>${esc(p.name)} · ${esc(c.month)} · ${hrW(p.checkStatus)}</p>`+selectField(hrW('status'),'result',[['checked',hrW('checked')],['followup',hrW('followup')]],'',true)+f('note','note',p.note,'maxlength="500"'),p.checkRevision);
 if(kind==='amounts'&&p&&d.configure){
  inner=form('opening',`<p>${esc(p.name)} · ${year}</p>`+f('start','startMonth',open.startMonth,monthRange)+f('opening','openingHours',open.openingHours,'type="number" step=".01" min="0" required')+reason,open.revision);
  if(d.policy&&open.startMonth)inner+=form('adjustment',`<h3>${hrW('adjust')} · ${esc(c.month)}</h3>`+f('adjust','hours','','type="number" step=".01" required')+reason,open.revision);
 }
 if(inner)modal(hrW(kind),inner);
}
document.addEventListener('change',e=>{
 const filter=e.target.dataset?.hrFilter;if(!filter)return;
 if(filter==='month'&&!/^\d{4}-(0[1-9]|1[0-2])$/.test(e.target.value))return;
 const r=route();r[filter]=e.target.value;
 if(filter==='company')delete r.department;
 location.hash=new URLSearchParams(r).toString();
});
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-hr-act]');if(!b)return;
 if(b.dataset.hrAct==='reload'){clearHRWorkbench();render();return}
 hrWorkForm(b.dataset.hrAct,b.dataset.employee||'');
});
document.addEventListener('submit',async e=>{
 const f=e.target.closest?.('form[data-hr-form]');if(!f)return;
 e.preventDefault();const submit=e.submitter||f.querySelector('button[type=submit]');
 if(submit?.disabled)return;if(submit)submit.disabled=true;const error=f.querySelector('.error');if(error)error.textContent='';
 const b=Object.fromEntries(new FormData(f)),d=f.dataset;
 Object.assign(b,{company:d.company,month:d.month,employeeId:d.employee,revision:Number(d.revision),fingerprint:d.fingerprint});
 if('reservePending'in b)b.reservePending=b.reservePending==='yes';
 try{await api('hrwork/'+d.hrForm,b);$('#dialog').close();clearHRWorkbench();render();flash(hrW('saved'))}
 catch(err){if(err.code!=='STALE_SESSION'){if(error)error.textContent=err.message;else flash(err.message);if(submit)submit.disabled=false}}
});
