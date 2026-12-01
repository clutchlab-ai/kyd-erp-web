// Files remain on the authenticated API. Only metadata is part of the workspace response.
let attachmentLegacyDocuments=null;
const attachmentFiles=(kind,id)=>(state.attachments?.files||[]).filter(f=>f.kind===kind&&f.targetId===id);
function attachmentLinks(kind,id){return attachmentFiles(kind,id).map(f=>`<p>${button(L('下載','Download','ទាញយក')+' · '+f.name,'attachment-download',`data-id="${esc(f.id)}"`,false)} <small>${Math.ceil(f.size/1024)} KB</small></p>`).join('')}
function requestAttachmentsPanel(r){if(!['leave','overtime','field'].includes(r.kind))return '';const editable=r.owner===state.session.user.id&&['draft','returned','withdrawn'].includes(r.status);return `<section class="section-gap"><h3>${r.kind==='leave'?L('請假證明','Leave evidence','ឯកសារបញ្ជាក់ច្បាប់ឈប់'):L('申請附件','Request attachments','ឯកសារភ្ជាប់សំណើ')}</h3>${attachmentLinks('leave',r.id)||`<p class="sub">${L('尚無可查看的附件','No attachments available','មិនមានឯកសារភ្ជាប់ដែលអាចមើល')}</p>`}${editable?button(L('上傳 PDF／照片','Upload PDF / photo','ផ្ទុក PDF / រូបថត'),'attachment-upload',`data-kind="leave" data-id="${esc(r.id)}"`,false):''}</section>`}
function documentState(d){const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Phnom_Penh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),days=d.expiresOn?Math.ceil((Date.parse(d.expiresOn)-Date.parse(today))/86400000):null;return d.status==='not_applicable'?{key:'na',label:L('不適用','Not applicable','មិនអនុវត្ត'),color:''}:days!==null&&days<0?{key:'expired',label:L('已到期','Expired','ផុតកំណត់'),color:'red'}:days!==null&&days<=30?{key:'soon',label:L('30 天內到期','Expires within 30 days','ផុតកំណត់ក្នុង ៣០ ថ្ងៃ'),color:'amber'}:d.status==='renewing'?{key:'renewing',label:L('續辦中','Renewing','កំពុងបន្ត'),color:'amber'}:d.status==='awaiting'?{key:'awaiting',label:L('待補件','Awaiting documents','រង់ចាំឯកសារ'),color:'amber'}:{key:'valid',label:L('有效','Valid','មានសុពលភាព'),color:'green'}}
function documentTypeLabel(type){
 const labels={'勞動合約':['Employment contract','កិច្ចសន្យាការងារ'],'護照':['Passport','លិខិតឆ្លងដែន'],
  '工作許可':['Work permit','បណ្ណការងារ'],'簽證':['Visa','ទិដ្ឋាការ'],'保密協議':['Confidentiality agreement','កិច្ចព្រមព្រៀងរក្សាការសម្ងាត់'],
  '其他證件':['Other document','ឯកសារផ្សេង']};
 return Object.hasOwn(labels,type)?L(type,...labels[type]):type;
}
function documentRecordUrl(d){
 const params={detail:d.id,company:d.company};
 if(route().filter)params.filter=route().filter;
 return href('documents',params);
}
function followupOutcome(outcome){
 const labels={reminded:['已提醒補件','Requested missing documents','បានរំលឹកឱ្យបំពេញឯកសារ'],
  renewing:['續辦中','Renewal in progress','កំពុងបន្តសុពលភាព'],received:['已收到新證件','New document received','បានទទួលឯកសារថ្មី']};
 return Object.hasOwn(labels,outcome)?L(...labels[outcome]):outcome;
}
function documentRecordPage(d,people){
 const back=href('documents',{company:d.company,...(route().filter?{filter:route().filter}:{})});
 const person=people.find(person=>person.id===d.employeeId),status=documentState(d);
 const dates=[[L('簽發日期','Issued on','ថ្ងៃចេញ'),d.issuedOn],[L('到期日期','Expiry date','ថ្ងៃផុតកំណត់'),d.expiresOn],
  [L('下次跟進日期','Next follow-up','ថ្ងៃតាមដានបន្ទាប់'),d.followupOn]];
 const history=(d.followups||[]).slice().reverse().map(entry=>`<li><strong>${esc(followupOutcome(entry.outcome))}</strong>
  <p>${esc(entry.note)}</p><small>${esc(entry.at?.slice(0,10))} · ${esc(entry.actorName)} · ${L('下次跟進','Next follow-up','តាមដានបន្ទាប់')} ${esc(entry.nextOn)}
  ${entry.newExpiry?' · '+esc(entry.previousExpiry||'—')+' → '+esc(entry.newExpiry):''}</small></li>`).join('');
 return `<p><a href="${back}">← ${t('證件與合約')}</a></p>`+title(documentTypeLabel(d.type),[person?.name||d.employeeId,companyName(d.company)].join(' · '))+
  `<section class="card"><span class="badge ${status.color}">${status.label}</span><dl class="details">${dates.map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value||'—')}</dd></div>`).join('')}</dl>
  ${d.notes?`<p>${esc(d.notes)}</p>`:''}${d.canReadFile?attachmentLinks('document',d.id):''}
  ${d.canEdit?`<div class="button-row">${button(L('記錄跟進','Record follow-up','កត់ត្រាការតាមដាន'),'document-followup',`data-id="${esc(d.id)}"`)}
   ${button(L('編輯','Edit','កែ'),'attachment-document',`data-id="${esc(d.id)}"`,false)}
   ${button(L('上傳','Upload','ផ្ទុកឡើង'),'attachment-upload',`data-kind="document" data-id="${esc(d.id)}"`,false)}</div>`:''}</section>`+
  (d.canReadFile?`<section class="card section-gap"><h2>${L('跟進紀錄','Follow-up history','ប្រវត្តិតាមដាន')}</h2>
   ${history?`<ol>${history}</ol>`:`<p>${L('尚無跟進紀錄','No follow-ups yet','មិនទាន់មានកំណត់ត្រាតាមដាន')}</p>`}</section>`:'');
}
function documentFollowupForm(id){
 const d=state.attachments?.documents?.find(x=>x.id===id);
 if(!d?.canEdit||!writeReady())return;
 const dateLabel=L('下次跟進日期','Next follow-up','ថ្ងៃតាមដានបន្ទាប់');
 const expiryLabel=L('新到期日（如適用）','New expiry date (if applicable)','ថ្ងៃផុតកំណត់ថ្មី (បើមាន)');
 const fields=selectField(L('跟進結果','Follow-up outcome','លទ្ធផលតាមដាន'),'outcome',
  ['reminded','renewing','received'].map(key=>[key,followupOutcome(key)]),'',true)+
  input(dateLabel,'nextOn','','type="date" required')+input(expiryLabel,'newExpiry','','type="date" disabled')+
  `<label>${L('處理內容','Follow-up note','កំណត់ត្រាតាមដាន')}<textarea name="note" maxlength="500" required></textarea></label>`;
 modal(L('記錄跟進','Record follow-up','កត់ត្រាការតាមដាន'),`<form class="form" data-attachment-form="followup" data-id="${esc(id)}" data-revision="${d.revision}">${fields}${formEnd()}`);
 const f=$('#dialog form');
 f.elements.outcome.addEventListener('change',()=>{const enable=f.elements.outcome.value==='received';f.elements.newExpiry.disabled=!enable;if(!enable)f.elements.newExpiry.value='';});
}
function documentStatusName(k){return ({valid:L('有效','Valid','មានសុពលភាព'),renewing:L('續辦中','Renewing','កំពុងបន្ត'),awaiting:L('待補件','Awaiting documents','រង់ចាំឯកសារ'),not_applicable:L('不適用','Not applicable','មិនអនុវត្ត')})[k]||k}
function documentNextStep(d){
 if(d.status==='not_applicable')return L('目前不適用；保留紀錄。','Not applicable; record retained.','មិនអនុវត្ត; រក្សាកំណត់ត្រា។');
 if(d.canEdit)return d.status==='awaiting'?L('補齊資料後，上傳文件。','Complete the details and upload the file.','បំពេញព័ត៌មាន ហើយផ្ទុកឯកសារ។'):['expired','soon','renewing'].includes(documentState(d).key)?L('核對續辦進度，更新文件與期限。','Check renewal progress and update the file and expiry.','ពិនិត្យការបន្ត ហើយកែឯកសារ និងថ្ងៃផុតកំណត់។'):L('需要時更新文件資料。','Update document details when needed.','កែព័ត៌មានឯកសារពេលចាំបាច់។');
 return ['expired','soon','awaiting','renewing'].includes(documentState(d).key)?L('請聯繫人資補件或續辦。','Contact HR for missing documents or renewal.','ទាក់ទង HR ដើម្បីបំពេញឯកសារ ឬបន្ត។'):L('可查看狀態；更新請聯繫人資。','View status here; contact HR for updates.','មើលស្ថានភាពនៅទីនេះ; ទាក់ទង HR ដើម្បីកែ។');
}
function documentEmptyState(filter,canAdd){
 if(filter)return empty(L('此篩選沒有文件','No documents match this filter','គ្មានឯកសារត្រូវនឹងតម្រងនេះ'),L('切換「全部」查看此公司其他文件。','Select All to see other documents in this company.','ជ្រើស ទាំងអស់ ដើម្បីមើលឯកសារផ្សេងរបស់ក្រុមហ៊ុននេះ។'));
 return empty(L('尚無可查看的文件','No documents available','មិនមានឯកសារដែលអាចមើល'),canAdd?L('新增文件資料後，再上傳 PDF 或照片。','Add document details, then upload a PDF or photo.','បន្ថែមព័ត៌មានឯកសារ រួចផ្ទុក PDF ឬរូបថត។'):L('由授權人資維護文件；建立後可在這裡查看期限與進度。','Authorized HR staff maintain these records. Dates and progress appear here once added.','HR ដែលមានសិទ្ធិថែទាំកំណត់ត្រាទាំងនេះ។ ពេលបញ្ចូលរួច កាលបរិច្ឆេទ និងវឌ្ឍនភាពបង្ហាញនៅទីនេះ។'));
}
function documentMobileCard(d,people){
 const person=people.find(p=>p.id===d.employeeId),status=documentState(d);
 return `<article class="card"><span class="badge ${status.color}">${status.label}</span>${['renewing','awaiting'].includes(d.status)&&status.key!==d.status?` <span class="badge">${documentStatusName(d.status)}</span>`:''}<h3><a href="${documentRecordUrl(d)}">${esc(documentTypeLabel(d.type))}</a></h3><p>${esc(person?.name||d.employeeId)} · ${esc(companyName(d.company))}</p><dl class="details"><div><dt>${L('到期日期','Expiry date','ថ្ងៃផុតកំណត់')}</dt><dd>${esc(d.expiresOn||'—')}</dd></div>${d.followupOn?`<div><dt>${L('追蹤日期','Follow-up date','ថ្ងៃតាមដាន')}</dt><dd>${esc(d.followupOn)}</dd></div>`:''}</dl><p>${esc(documentNextStep(d))}</p>${d.notes?`<p class="help">${esc(d.notes)}</p>`:''}${d.canReadFile?attachmentLinks('document',d.id):''}${d.canEdit?`<div class="button-row">${button(L('編輯','Edit','កែ'),'attachment-document',`data-id="${esc(d.id)}"`,false)}${button(L('上傳','Upload','ផ្ទុកឡើង'),'attachment-upload',`data-kind="document" data-id="${esc(d.id)}"`,false)}</div>`:''}</article>`;
}
function documentsFilesPage(){
 const a=state.attachments||{documents:[],people:[],files:[]},all=a.documents.filter(d=>!state.company||state.company===d.company),filter=route().filter||'',rows=all.filter(d=>!filter||(filter==='following'?['renewing','awaiting'].includes(d.status)||Boolean(d.followups?.length):filter==='awaiting'?d.status==='awaiting':documentState(d).key===filter)),person=id=>a.people.find(p=>p.id===id),add=a.people.some(p=>p.canCreate&&(!state.company||p.company===state.company));
 const id=route().detail;
 if(id){
  const record=all.find(d=>d.id===id&&(!route().company||route().company===d.company));
  return record?documentRecordPage(record,a.people):title(t('證件與合約'))+empty(t('找不到資料'),'',
    `<a href="${href('documents',state.company?{company:state.company}:{})}">${t('返回')}</a>`);
 }
 return title('證件與合約',L('按員工查看文件、到期日與續辦進度。','Track employee files, expiry dates and renewals.','តាមដានឯកសារបុគ្គលិក ថ្ងៃផុតកំណត់ និងការបន្ត។'),add?button(L('新增證件／合約','Add document / contract','បន្ថែមឯកសារ / កិច្ចសន្យា'),'attachment-document',''):'' )+
 stats([[L('全部文件','Documents','ឯកសារទាំងអស់'),all.length],[L('已到期','Expired','ផុតកំណត់'),all.filter(d=>documentState(d).key==='expired').length],[L('30 天內到期','Due within 30 days','ផុតកំណត់ក្នុង ៣០ ថ្ងៃ'),all.filter(d=>documentState(d).key==='soon').length],[L('續辦／待補件','Renewing / awaiting','កំពុងបន្ត / រង់ចាំ'),all.filter(d=>['renewing','awaiting'].includes(d.status)).length]])+
 `<div class="tabs">${[['',L('全部','All','ទាំងអស់')],['expired',L('已到期','Expired','ផុតកំណត់')],['soon',L('即將到期','Expiring soon','ជិតផុតកំណត់')],['awaiting',L('待補件','Awaiting','រង់ចាំឯកសារ')],['following',L('跟進紀錄','Follow-ups','កំណត់ត្រាតាមដាន')]].map(([key,label])=>`<a class="${filter===key?'active':''}" href="${href('documents',{filter:key,...(state.company?{company:state.company}:{})})}">${label}</a>`).join('')}</div>`+
 (rows.length?'<div class="workflow-list">'+table(['員工',L('文件類型','Document type','ប្រភេទឯកសារ'),'狀態',L('到期／追蹤','Expiry / follow-up','ផុតកំណត់ / តាមដាន'),L('附件','Files','ឯកសារ'),''],rows.map(d=>{const p=person(d.employeeId),s=documentState(d);return `<tr><td><strong>${esc(p?.name||d.employeeId)}</strong><small>${esc(companyName(d.company))}</small></td><td><a href="${documentRecordUrl(d)}">${esc(documentTypeLabel(d.type))}</a><small>${esc(d.notes||'')}</small></td><td><span class="badge ${s.color}">${s.label}</span>${['renewing','awaiting'].includes(d.status)&&s.key!==d.status?`<small>${documentStatusName(d.status)}</small>`:''}</td><td>${esc(d.expiresOn||'—')}<small>${d.followupOn?L('追蹤','Follow up','តាមដាន')+' '+esc(d.followupOn):''}</small></td><td>${d.canReadFile?attachmentLinks('document',d.id)||'—':L('僅顯示文件狀態','Status only','បង្ហាញតែស្ថានភាព')}</td><td><p class="help">${esc(documentNextStep(d))}</p><div class="button-row">${d.canEdit?button(L('編輯','Edit','កែ'),'attachment-document',`data-id="${esc(d.id)}"`,false)+button(L('上傳','Upload','ផ្ទុកឡើង'),'attachment-upload',`data-kind="document" data-id="${esc(d.id)}"`,false):''}</div></td></tr>`}))+`<div class="wf-mobile-list">${rows.map(d=>documentMobileCard(d,a.people)).join('')}</div></div>`:documentEmptyState(filter,add))+
 (attachmentLegacyDocuments?`<details class="section-gap"><summary>${L('原名冊的文件備註','Document notes from the original roster','កំណត់សម្គាល់ឯកសារពីបញ្ជីដើម')}</summary>${attachmentLegacyDocuments()}</details>`:'');
}
function attachmentDocumentForm(id){
 if(!writeReady())return;const a=state.attachments||{},d=(a.documents||[]).find(x=>x.id===id),people=(a.people||[]).filter(p=>p.canCreate&&(!state.company||state.company===p.company));if(id&&!d?.canEdit)return;if($('#dialog').open)$('#dialog').close();
 modal(d?L('編輯證件／合約','Edit document / contract','កែឯកសារ / កិច្ចសន្យា'):L('新增證件／合約','Add document / contract','បន្ថែមឯកសារ / កិច្ចសន្យា'),`<form class="form" data-attachment-form="document" ${d?`data-id="${esc(d.id)}" data-revision="${d.revision}"`:''}>${d?`<p><strong>${esc(a.people.find(p=>p.id===d.employeeId)?.name||d.employeeId)}</strong> · ${esc(companyName(d.company))}</p><input type="hidden" name="employeeId" value="${esc(d.employeeId)}">`:selectField('員工','employeeId',people.map(p=>[p.id,p.name+' · '+companyName(p.company)]),'',true)}${selectField(L('文件類型','Document type','ប្រភេទឯកសារ'),'type',(a.documentTypes||[]).map(t=>[t,documentTypeLabel(t)]),d?.type||'',true)}<div class="grid">${input(L('簽發日期','Issued on','ថ្ងៃចេញ'),'issuedOn',d?.issuedOn||'','type="date"')}${input(L('到期日期','Expires on','ថ្ងៃផុតកំណត់'),'expiresOn',d?.expiresOn||'','type="date"')}${input(L('下次追蹤日期','Next follow-up','ថ្ងៃតាមដានបន្ទាប់'),'followupOn',d?.followupOn||'','type="date"')}</div>${selectField('狀態','status',['valid','renewing','awaiting','not_applicable'].map(k=>[k,documentStatusName(k)]),d?.status||'awaiting',true)}<label>${t('備註')}<textarea name="notes" maxlength="2000">${esc(d?.notes||'')}</textarea></label><p class="help">${L('儲存後可直接上傳 PDF、JPEG 或 PNG。','Save the details, then upload PDF, JPEG or PNG files.','រក្សាព័ត៌មាន រួចផ្ទុក PDF, JPEG ឬ PNG។')}</p>${formEnd()}`);
}
function attachmentUploadForm(kind,id){if(!writeReady())return;const r=kind==='leave'?state.records.find(r=>r.id===id):(state.attachments?.documents||[]).find(d=>d.id===id);if(!r)return;if($('#dialog').open)$('#dialog').close();modal(L('上傳附件','Upload file','ផ្ទុកឯកសារ'),`<form class="form" data-attachment-form="upload" data-kind="${esc(kind)}" data-id="${esc(id)}" data-revision="${r.revision}"><p>${esc(kind==='leave'?r.data.title:r.type)} · ${esc(companyName(r.company))}</p><label>${L('選擇 PDF 或照片','Choose a PDF or photo','ជ្រើស PDF ឬរូបថត')}<input type="file" name="file" accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png" required></label><p class="help">${L('每個檔案最多 2 MB。上傳後，只有有權限查看這份單據的人可以下載。','Up to 2 MB per file. Files can be downloaded only by authorized viewers.','ឯកសារនីមួយៗអតិបរមា ២ MB។ មានតែអ្នកមានសិទ្ធិប៉ុណ្ណោះដែលអាចទាញយក។')}</p>${formEnd(L('上傳','Upload','ផ្ទុកឡើង'))}`)}
async function downloadAttachment(id){const epoch=workspaceAuthEpoch,f=(state.attachments?.files||[]).find(x=>x.id===id);if(!f)return;try{const r=await api('attachments/download',{id});assertWorkspaceEpoch(epoch);const bytes=Uint8Array.from(atob(r.base64),c=>c.charCodeAt(0)),url=URL.createObjectURL(new Blob([bytes],{type:r.mime})),a=document.createElement('a');a.href=url;a.download=r.name;a.rel='noopener';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}catch(e){if(epoch===workspaceAuthEpoch)flash(e.message)}}
function initializeAttachmentUI(){
 attachmentLegacyDocuments=documents;documents=documentsFilesPage;
 document.addEventListener('click',event=>{const b=event.target.closest('[data-action]');if(!b)return;if(b.dataset.action==='document-followup')documentFollowupForm(b.dataset.id);if(b.dataset.action==='attachment-document')attachmentDocumentForm(b.dataset.id);if(b.dataset.action==='attachment-upload')attachmentUploadForm(b.dataset.kind,b.dataset.id);if(b.dataset.action==='attachment-download')downloadAttachment(b.dataset.id)});
 document.addEventListener('submit',async event=>{const f=event.target.closest('[data-attachment-form]');if(!f)return;event.preventDefault();const epoch=workspaceAuthEpoch,submit=f.querySelector('button.primary'),error=f.querySelector('.error');submit.disabled=true;error.textContent='';try{let result;if(f.dataset.attachmentForm==='upload'){const file=f.elements.file.files[0];if(!file||file.size>2097152)throw new Error(L('請選擇 2 MB 內的 PDF、JPEG 或 PNG。','Choose a PDF, JPEG or PNG up to 2 MB.','ជ្រើស PDF, JPEG ឬ PNG មិនលើស ២ MB។'));const bytes=new Uint8Array(await file.arrayBuffer());assertWorkspaceEpoch(epoch);let binary='';for(let offset=0;offset<bytes.length;offset+=32768)binary+=String.fromCharCode(...bytes.subarray(offset,offset+32768));const mime=file.type||(/\.pdf$/i.test(file.name)?'application/pdf':/\.png$/i.test(file.name)?'image/png':'image/jpeg');result=await api('attachments/upload',{kind:f.dataset.kind,targetId:f.dataset.id,revision:Number(f.dataset.revision),name:file.name,mime,base64:btoa(binary)})}else if(f.dataset.attachmentForm==='followup'){result=await api('attachments/followup',{...Object.fromEntries(new FormData(f)),id:f.dataset.id,revision:Number(f.dataset.revision)});}else result=await api('attachments/document',{...Object.fromEntries(new FormData(f)),...(f.dataset.id?{id:f.dataset.id,revision:Number(f.dataset.revision)}:{})});assertWorkspaceEpoch(epoch);$('#dialog').close();await refresh();assertWorkspaceEpoch(epoch);if(f.dataset.kind==='leave')recordView(f.dataset.id);else if(f.dataset.attachmentForm==='document'&&!f.dataset.id)attachmentUploadForm('document',result.id);flash(t('儲存成功'))}catch(e){if(epoch===workspaceAuthEpoch)error.textContent=e.message}finally{submit.disabled=false}});
}
