// Finalized payslips for employees are independently scoped by the payroll API.
const payOpsText={
 batches:['計薪批次','Payroll batches','បញ្ជីគណនាប្រាក់ខែ'],slips:['我的薪資單','My payslips','ប័ណ្ណប្រាក់ខែរបស់ខ្ញុំ'],base:['名冊薪資基礎資料','Roster pay details','ទិន្នន័យប្រាក់ខែពីបញ្ជីបុគ្គលិក'],
 insurance:['登記社保繳費紀錄','Record insurance receipt','កត់ត្រាការបង់វិភាគទាន'],receipt:['社保紀錄','Insurance record','កំណត់ត្រារបបសន្តិសុខសង្គម'],
 create:['新增計薪批次','New payroll batch','បង្កើតបញ្ជីប្រាក់ខែ'],row:['編製員工明細','Enter pay items','បញ្ចូលប្រាក់ខែបុគ្គលិក'],remove:['移除員工明細','Remove pay row','ដកទិន្នន័យបុគ្គលិកចេញ'],
 submit:['指定人員並送審','Assign and submit','កំណត់អ្នកពិនិត្យ ហើយបញ្ជូន'],review:['複核通過','Complete review','បញ្ចប់ការពិនិត្យ'],approve:['核准批次','Approve batch','អនុម័តបញ្ជីប្រាក់ខែ'],
 return:['退回補充','Return for changes','បញ្ជូនត្រឡប់ឱ្យកែ'],recall:['收回修改','Recall for editing','ដកសំណើមកកែប្រែ'],finalize:['確認並發出薪資單','Publish payslips','ចេញប័ណ្ណប្រាក់ខែ'],open:['查看批次','Open batch','បើកបញ្ជីប្រាក់ខែ'],
 draft:['編製中','Draft','ព្រាង'],returned:['待編製人修正','Returned to preparer','រង់ចាំអ្នករៀបចំកែ'],reviewState:['待複核','Pending review','រង់ចាំពិនិត្យ'],approval:['待核准','Pending approval','រង់ចាំអនុម័ត'],approved:['待發出薪資單','Ready to publish','រង់ចាំចេញប័ណ្ណប្រាក់ខែ'],finalized:['薪資單已發出','Payslips published','បានចេញប័ណ្ណប្រាក់ខែ'],
 basic:['基本薪資','Basic pay','ប្រាក់ខែគោល'],allowance:['津貼','Allowances','ប្រាក់ឧបត្ថម្ភ'],overtime:['加班金額','Overtime pay','ប្រាក់ថែមម៉ោង'],leaveDeduction:['假勤扣款','Leave deductions','ប្រាក់កាត់ដោយការឈប់សម្រាក'],
 employeeInsurance:['員工社保負擔','Employee insurance','វិភាគទានបុគ្គលិក'],employerInsurance:['公司社保負擔','Employer insurance','វិភាគទាននិយោជក'],otherDeduction:['其他扣款','Other deductions','ប្រាក់កាត់ផ្សេងៗ'],net:['實發金額','Net pay','ប្រាក់ខែសុទ្ធ'],gross:['應發金額','Gross pay','ប្រាក់ខែសរុប'],deductions:['扣款合計','Total deductions','ប្រាក់កាត់សរុប'],
 reviewer:['複核人','Reviewer','អ្នកពិនិត្យ'],approver:['核准人','Approver','អ្នកអនុម័ត'],history:['處理紀錄','History','ប្រវត្តិដំណើរការ'],month:['薪資月份','Payroll month','ខែប្រាក់ខែ'],
 waiting:['下一步','Next step','ជំហានបន្ទាប់'],published:['已封存；員工可查本人薪資單。','Archived. Employees can see their own payslip.','បានរក្សាទុក។ បុគ្គលិកអាចមើលប័ណ្ណប្រាក់ខែផ្ទាល់ខ្លួន។']
};
const payItemKeys=['basic','allowance','overtime','leaveDeduction','employeeInsurance','employerInsurance','otherDeduction'];
const payOpsLabel=k=>L(...payOpsText[k]);
const payOpsState=b=>payOpsLabel(b.status==='review'?'reviewState':b.status);
const payOpsMoney=n=>money(n/100,'USD');
function payOpsData(){return state.payrollOps||{companies:[],batches:[],candidates:[],slips:[]}}
function payOpsButton(action,b,employee=''){
 return '<button type="button" data-pay-operation="'+esc(action)+'" data-id="'+esc(b?.id||'')+'" data-staff="'+esc(employee)+'">'+esc(payOpsLabel(action))+'</button>';
}
function payOpsNext(b){
 const name=id=>b.people?.[id]||id||'';
 const steps={draft:name(b.creatorId),returned:name(b.creatorId),review:name(b.reviewerId),approval:name(b.approverId),approved:L('由有薪資生效權限的人員發出','Payroll publisher','អ្នកមានសិទ្ធិចេញប័ណ្ណប្រាក់ខែ'),finalized:payOpsLabel('published')};
 return steps[b.status]||'';
}
function payOpsBreakdown(row){
 return '<dl class="details">'+[...payItemKeys,'gross','deductions','net'].map(k=>'<div><dt>'+esc(payOpsLabel(k))+'</dt><dd>'+payOpsMoney(row[k])+'</dd></div>').join('')+'</dl>';
}
function payOpsBatch(b){
 const actions=b.actions||[], before=b.history||[];
 const controls=actions.filter(a=>a!=='remove').map(a=>payOpsButton(a,b)).join(' ');
 const staff=b.rows.map(r=>'<tr><td><details><summary>'+esc(r.name||r.employeeId)+'</summary>'+payOpsBreakdown(r)+'</details></td><td>'+payOpsMoney(r.gross)+'</td><td>'+payOpsMoney(r.deductions)+'</td><td>'+payOpsMoney(r.net)+'</td><td>'+(actions.includes('row')?payOpsButton('row',b,r.employeeId)+' '+payOpsButton('remove',b,r.employeeId):'')+'</td></tr>');
 const insurance=b.status==='finalized'?'<section class="card"><h2>'+esc(payOpsLabel('receipt'))+'</h2><p>'+['employeeInsurance','employerInsurance'].map(k=>esc(payOpsLabel(k))+' '+payOpsMoney(b.rows.reduce((n,r)=>n+r[k],0))).join(' · ')+'</p>'+(b.insurance?'<p>'+esc(b.insurance.date)+' · '+esc(b.insurance.reference)+' · '+esc(b.insurance.actor)+'</p><p>'+esc(b.insurance.note)+'</p>':'<p>'+L('尚未登記','Not recorded','មិនទាន់បានកត់ត្រា')+'</p>')+'</section>':'';
 return '<a href="'+href('payroll',{company:b.company})+'">← '+esc(payOpsLabel('batches'))+'</a><section class="card"><h2>'+esc(companyName(b.company))+' · '+esc(b.month)+'</h2><p><strong>'+esc(payOpsState(b))+'</strong> · '+esc(payOpsLabel('waiting'))+' · '+esc(payOpsNext(b))+'</p>'+controls+'</section>'+
 table([t('員工'),payOpsLabel('gross'),payOpsLabel('deductions'),payOpsLabel('net'),t('操作')],staff)+insurance+'<details class="card"><summary>'+esc(payOpsLabel('history'))+'</summary>'+before.map(h=>'<p>'+esc(h.at.slice(0,10))+' · '+esc(h.actor)+' · '+esc(payOpsLabel(h.action))+(h.note?' · '+esc(h.note):'')+'</p>').join('')+'</details>';
}
function renderPayrollOperations(own=false){
 const d=payOpsData(),selected=route().detail;
 if(own){
  const slips=d.slips.filter(x=>(!selected||x.id===selected)&&(!state.company||x.company===state.company)).sort((a,b)=>b.month.localeCompare(a.month));
  return '<section class="card"><h2>'+esc(payOpsLabel('slips'))+'</h2>'+(slips.map(s=>'<details '+(selected?'open':'')+'><summary>'+esc(s.month)+' · '+esc(companyName(s.company))+' · '+payOpsMoney(s.row.net)+'</summary>'+payOpsBreakdown(s.row)+'</details>').join('')||'<p>'+L('薪資單發出後，可在這裡查看。','Payslips appear here after publication.','ប័ណ្ណប្រាក់ខែបង្ហាញទីនេះ បន្ទាប់ពីបានចេញ។')+'</p>')+'</section>';
 }
 const batches=d.batches.filter(x=>!state.company||x.company===state.company).sort((a,b)=>b.month.localeCompare(a.month));
 if(selected){const b=batches.find(x=>x.id===selected);return b?payOpsBatch(b):empty('找不到資料')}
 const create=d.companies.some(c=>c.create&&(!state.company||c.code===state.company));
 return '<section class="card"><div class="card-title"><h2>'+esc(payOpsLabel('batches'))+'</h2>'+(create?payOpsButton('create'):'')+'</div><p>'+L('各公司分開編製。按 USD 輸入核實金額，複核及核准後發出薪資單。','Enter confirmed USD amounts by employer. Publish payslips after review and approval.','បញ្ចូលចំនួនប្រាក់ជា USD ដែលបានបញ្ជាក់តាមនិយោជក។ ចេញប័ណ្ណប្រាក់ខែក្រោយពិនិត្យ និងអនុម័ត។')+'</p></section>'+
 table([payOpsLabel('month'),t('公司'),t('狀態'),payOpsLabel('waiting'),t('操作')],batches.map(b=>'<tr><td>'+esc(b.month)+'</td><td>'+esc(companyName(b.company))+'</td><td>'+esc(payOpsState(b))+'</td><td>'+esc(payOpsNext(b))+'</td><td><a href="'+href('payroll',{detail:b.id,company:b.company})+'">'+esc(payOpsLabel('open'))+'</a></td></tr>'))+payPresetList(d);
}
function payOpsInput(label,name,type,value='',attrs=''){
 return '<label>'+esc(label)+'<input required name="'+esc(name)+'" type="'+type+'" value="'+esc(value)+'" '+attrs+'></label>';
}
function payOpsForm(action,id,employeeId){
 if(!writeReady())return;
 const d=payOpsData(),b=d.batches.find(x=>x.id===id);
 if(action!=='create'&&(!b||!b.actions.includes(action)))return;
 let body='';
 if(action==='create'){
  const cos=d.companies.filter(c=>c.create&&(!state.company||state.company===c.code)).map(c=>[c.code,companyName(c.code)]);
  body=selectField(t('公司'),'company',cos,cos.length===1?cos[0][0]:'',true)+payOpsInput(payOpsLabel('month'),'month','month');
 }else if(action==='row'){
  const old=b.rows.find(x=>x.employeeId===employeeId),people=state.payroll.filter(p=>p.companyCode===b.company&&!b.rows.some(r=>r.employeeId===p.id));
  body=old?'<p>'+esc(old.name)+'</p><input type="hidden" name="employeeId" value="'+esc(employeeId)+'">':selectField(t('員工'),'employeeId',people.map(p=>[p.id,p.displayName+' · '+personId(p)]),'',true);
  if(!old&&b.startingAmounts?.length)body+='<p><button type="button" data-pay-prefill disabled>'+L('預設帶入空白欄位','Fill blank fields from starting amounts','បំពេញវាលទទេពីប្រាក់កំណត់ទុក')+'</button> <span data-pay-hint role="status"></span></p>';
  body+='<p>'+L('逐項填寫本月核實的美元金額。無此項目時填 0。','Enter confirmed USD amounts for this month. Enter 0 if not applicable.','បញ្ចូលប្រាក់ USD ដែលបានបញ្ជាក់សម្រាប់ខែនេះ។ បញ្ចូល 0 បើមិនអនុវត្ត។')+'</p><div class="form-grid">'+payItemKeys.map(k=>payOpsInput(payOpsLabel(k)+' (USD)',k,'number',old?(old[k]/100).toFixed(2):'','min="0" max="999999999.99" step="0.01" inputmode="decimal"')).join('')+'</div>';
 }else if(action==='submit'){
  const a=d.candidates.filter(x=>x.company===b.company);
  body=selectField(payOpsLabel('reviewer'),'reviewerId',a.filter(x=>x.review).map(x=>[x.id,x.name]),b.reviewerId||'',true)+selectField(payOpsLabel('approver'),'approverId',a.filter(x=>x.approve).map(x=>[x.id,x.name]),b.approverId||'',true)+'<p>'+L('複核人、核准人與編製人須為三位不同人員。','Preparer, reviewer and approver must be three different people.','អ្នករៀបចំ អ្នកពិនិត្យ និងអ្នកអនុម័តត្រូវជាមនុស្សបីនាក់ផ្សេងគ្នា។')+'</p>';
 }else if(action==='insurance'){
  body=payOpsInput(t('日期'),'date','date')+payOpsInput(L('繳費憑證編號','Receipt reference','លេខបង្កាន់ដៃ'),'reference','text','','maxlength="150"')+'<label>'+t('備註')+'<textarea name="note" maxlength="1000"></textarea></label>';
 }else if(action==='return'||action==='recall'){
  body=payOpsInput(t('原因'),'reason','text','','maxlength="1000"');
 }else if(action==='remove'){
  const row=b.rows.find(r=>r.employeeId===employeeId);if(!row)return;
  body='<p>'+esc(row.name)+'</p><input type="hidden" name="employeeId" value="'+esc(employeeId)+'">';
 }else{
  body='<p>'+esc(b.month)+' · '+esc(companyName(b.company))+' · '+esc(payOpsLabel('net'))+' '+payOpsMoney(b.rows.reduce((n,r)=>n+r.net,0))+'</p>';
  if(action==='finalize')body+='<p>'+L('確認後金額封存，員工可查看本人薪資單。轉帳另行辦理。','Publishing locks the amounts and releases personal payslips. Bank payments are separate.','ពេលចេញប័ណ្ណប្រាក់ខែ ចំនួនប្រាក់ត្រូវបានចាក់សោ។ ការផ្ទេរប្រាក់ធ្វើដាច់ដោយឡែក។')+'</p>';
 }
 modal(payOpsLabel(action),'<form class="form" data-form="payrollops" data-kind="'+esc(action)+'" data-id="'+esc(id||'')+'" data-revision="'+(b?.revision??0)+'">'+body+'<div class="error" role="alert"></div><button class="primary">'+esc(payOpsLabel(action))+'</button></form>');
}
async function submitPayrollOps(f,v){
 const action=f.dataset.kind,body={...Object.fromEntries(v),id:f.dataset.id,revision:Number(f.dataset.revision)};
 if(action==='preset'){
  const employee=state.payroll.find(p=>p.id===v.get('employeeId'));if(!employee)throw new Error(t('找不到資料'));
  body.company=employee.companyCode;body.amounts=Object.fromEntries(payPresetKeys.map(k=>[k,v.get(k)]));
 }
 if(action==='row')body.amounts=Object.fromEntries(payItemKeys.map(k=>[k,v.get(k)]));
 const result=await api('payrollops/'+action,body);
 if(action==='create'){location.hash=href('payroll',{company:body.company,detail:result.id});}
}
document.addEventListener('click',e=>{const btn=e.target.closest('[data-pay-operation]');if(btn)payOpsForm(btn.dataset.payOperation,btn.dataset.id,btn.dataset.staff)});

const payPresetKeys=['basic','allowance','employeeInsurance','employerInsurance'];
function payPresetTitle(){return L('薪資與社保預設','Starting pay and insurance amounts','ចំនួនប្រាក់ខែ និងវិភាគទានកំណត់ទុក')}
function payPresetMonth(){return L('生效月份','Effective month','ខែចូលជាធរមាន')}
function payPresetList(data){
 const companies=data.companies.filter(c=>c.edit&&(!state.company||state.company===c.code));if(!companies.length)return '';
 const rows=(data.presets||[]).filter(p=>companies.some(c=>c.code===p.company)).sort((a,b)=>b.month.localeCompare(a.month));
 const person=id=>state.payroll.find(p=>p.id===id);
 return '<details class="card"><summary>'+esc(payPresetTitle())+'</summary><p>'+L('新建批次會保留該月份適用的預設。編製人可逐人帶入、核對後儲存。','A new batch keeps the starting amounts effective for its month. The preparer can use them when entering each person’s pay.','បញ្ជីប្រាក់ខែថ្មីរក្សាចំនួនទឹកប្រាក់ដែលមានប្រសិទ្ធភាពក្នុងខែនោះ។ អ្នករៀបចំអាចបំពេញ និងពិនិត្យសម្រាប់បុគ្គលិកម្នាក់ៗ។')+'</p><button type="button" data-pay-preset="">'+L('新增生效月份','Add effective month','បន្ថែមខែចូលជាធរមាន')+'</button>'+
 table([t('公司'),t('員工'),payPresetMonth(),...payPresetKeys.map(payOpsLabel),t('操作')],rows.map(p=>'<tr><td>'+esc(companyName(p.company))+'</td><td>'+esc(person(p.employeeId)?.displayName||p.employeeId)+'</td><td>'+esc(p.month)+'</td>'+payPresetKeys.map(k=>'<td>'+(Object.hasOwn(p.amounts,k)?payOpsMoney(p.amounts[k]):'—')+'</td>').join('')+'<td>'+(person(p.employeeId)?.companyCode===p.company&&person(p.employeeId)?.status==='在職'?'<button type="button" data-pay-preset="'+esc(p.id)+'">'+L('編輯','Edit','កែសម្រួល')+'</button>':'')+'</td></tr>'))+'</details>';
}
function payPresetForm(id){
 if(!writeReady())return;
 const d=payOpsData(),old=(d.presets||[]).find(p=>p.id===id);
 if(id&&!old)return;
 const companies=d.companies.filter(c=>c.edit&&(!state.company||state.company===c.code)).map(c=>c.code);
 const people=state.payroll.filter(p=>p.status==='在職'&&companies.includes(p.companyCode));
 if(!companies.length||old&&!people.some(p=>p.companyCode===old.company&&p.id===old.employeeId))return;
 const hidden=(k,v)=>'<input type="hidden" name="'+k+'" value="'+esc(v)+'">';
 let fields=old?'<p>'+esc(people.find(p=>p.id===old.employeeId).displayName)+' · '+esc(companyName(old.company))+' · '+esc(old.month)+'</p>'+hidden('employeeId',old.employeeId)+hidden('month',old.month):selectField(t('員工'),'employeeId',people.map(p=>[p.id,p.displayName+' · '+companyName(p.companyCode)+' · '+personId(p)]),'',true)+payOpsInput(payPresetMonth(),'month','month');
 fields+='<p>'+L('已確認的數額才填，空白表示未設定。金額以美元計。','Enter verified USD amounts only. Leave an unknown item blank.','បញ្ចូលតែប្រាក់ USD ដែលបានផ្ទៀងផ្ទាត់។ ទុកទទេបើមិនទាន់បានកំណត់។')+'</p><div class="form-grid">';
 for(const k of payPresetKeys){
  const value=old&&Object.hasOwn(old.amounts,k)?(old.amounts[k]/100).toFixed(2):'';
  fields+='<label>'+esc(payOpsLabel(k))+' (USD)<input type="number" name="'+k+'" min="0" max="999999999.99" step="0.01" inputmode="decimal" value="'+value+'"></label>';
 }
 fields+='</div><label>'+t('備註')+'<textarea name="note" maxlength="600">'+esc(old?.note||'')+'</textarea></label>';
 modal(payPresetTitle(),'<form class="form" data-form="payrollops" data-kind="preset" data-revision="'+(old?.revision||0)+'">'+fields+'<div class="error" role="alert"></div><button class="primary">'+t('儲存')+'</button></form>');
}
function previewPayStartingAmounts(form,apply){
 const hint=form.querySelector('[data-pay-hint]');if(!hint)return;
 const batch=payOpsData().batches.find(b=>b.id===form.dataset.id);
 const selected=form.elements.employeeId.value,preset=batch?.startingAmounts?.find(x=>x.employeeId===selected);
 const action=form.querySelector('[data-pay-prefill]');action.disabled=!preset;
 if(!preset){hint.textContent=selected?L('此批次沒有該員工的預設，可手動填寫。','No starting amounts for this employee in this batch. Enter amounts manually.','បញ្ជីនេះមិនមានប្រាក់កំណត់ទុកសម្រាប់បុគ្គលិកនេះទេ។ សូមបំពេញដោយដៃ។'):'';return;}
 if(apply)for(const key of payPresetKeys){
  const field=form.elements[key];if(field&&!field.value&&Object.hasOwn(preset.amounts,key))field.value=(preset.amounts[key]/100).toFixed(2);
 }
 hint.textContent=(apply?L('已帶入空白欄，請逐項核對。','Blank fields filled. Check each amount before saving.','បានបំពេញវាលទទេ។ សូមពិនិត្យមុនរក្សាទុក។'):L('可帶入本批次建立時的預設。','Starting amounts are available for this batch.','អាចប្រើចំនួនប្រាក់ដែលបានកំណត់ទុកសម្រាប់បញ្ជីនេះ។'))+' · '+payPresetMonth()+' '+preset.month;
}
document.addEventListener('click',e=>{
 const preset=e.target.closest('[data-pay-preset]');if(preset)payPresetForm(preset.dataset.payPreset);
 const fill=e.target.closest('[data-pay-prefill]');if(fill)previewPayStartingAmounts(fill.form,true);
});
document.addEventListener('change',e=>{
 const employee=e.target.closest('form[data-form="payrollops"][data-kind="row"] select[name="employeeId"]');
 if(!employee)return;
 for(const k of payItemKeys)employee.form.elements[k].value='';
 previewPayStartingAmounts(employee.form,false);
});
