const KEY='phonics-helper-v2', LEGACY_KEY='phonics-helper-v1';
const $=id=>document.getElementById(id);
const today=new Date();
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const plus=(date,days)=>{const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+days);return iso(d)};
const norm=s=>s.trim().toLowerCase().replace(/\s+/g,' ');
const CORRUPT_BACKUP_KEY=KEY+'-corrupt-backup';
function loadStoredData(){
  const raw=localStorage.getItem(KEY)||localStorage.getItem(LEGACY_KEY)||'';
  const parsed=parseStoredData(raw);
  if(parsed.corrupted){
    try{localStorage.setItem(CORRUPT_BACKUP_KEY,raw);localStorage.setItem(CORRUPT_BACKUP_KEY+'-at',new Date().toISOString());}catch{}
    parsed.data.recoveryWarning='检测到本机学习数据损坏，已保留最近一份原始副本并以空白记录启动。请尽快下载副本或从备份恢复。';
  }else if(parsed.repaired){
    parsed.data.recoveryWarning='检测到部分本机数据字段异常，已自动修复为安全默认值。建议尽快导出备份。';
  }
  return parsed.data;
}
let data=loadStoredData();
data.customWords=Array.isArray(data.customWords)?data.customWords:[];
data.parentAddedLedger=Array.isArray(data.parentAddedLedger)?data.parentAddedLedger:[];
// 完整音标独立缓存：课程表的 ipa 字段原先保存的是“拼读提示”，不能再当作整词音标展示。
data.fullIpaCache=data.fullIpaCache&&typeof data.fullIpaCache==='object'&&!Array.isArray(data.fullIpaCache)?data.fullIpaCache:{};
// 英/美音标分开保存；旧版只有一个 fullIpaCache，仍可作为临时参考，不会丢失。
data.ipaVariants=data.ipaVariants&&typeof data.ipaVariants==='object'&&!Array.isArray(data.ipaVariants)?data.ipaVariants:{};
// 只保存从用户本机 MDX 查询到的精简字段；不保存或上传整本词典内容。
data.dictionaryDetails=data.dictionaryDetails&&typeof data.dictionaryDetails==='object'&&!Array.isArray(data.dictionaryDetails)?data.dictionaryDetails:{};
const IPA_CACHE_VERSION='2026-12-31-british48-v2';
if(data.ipaCacheVersion!==IPA_CACHE_VERSION){
  // 旧在线缓存可能含美式音标；只清音标缓存，不动批改、错词、星星和计划。
  data.fullIpaCache={};data.ipaVariants={};
  Object.values(data.dictionaryDetails).forEach(item=>{if(item&&typeof item==='object')delete item.ipa;});
  data.customWords=data.customWords.map(item=>{const word=norm(item?.word||'');return item&&window.COURSE_IPA?.[word]?{...item,ipa:window.COURSE_IPA[word]}:item;});
  data.ipaCacheVersion=IPA_CACHE_VERSION;localStorage.setItem(KEY,JSON.stringify(data));
}
const CUSTOM_DATE_FIX_VERSION='2026-11-20-material-words-preserve-plan-v5';
if(data.customDateFixVersion!==CUSTOM_DATE_FIX_VERSION){
  const mistaken=new Set(['wood','fabric','paper','plastic','metal']);
  data.customWords=data.customWords.filter(x=>!(x?.addedDate==='2026-11-19'&&mistaken.has(norm(x.word||'')))).map(x=>mistaken.has(norm(x?.word||''))?{...x,addedDate:'2026-11-20'}:x);
  if(Array.isArray(data.curriculumPlan))data.curriculumPlan=data.curriculumPlan.map(day=>day?.date==='2026-11-19'?{...day,words:(day.words||[]).filter(x=>!mistaken.has(norm(typeof x==='string'?x:x.word||'')))}:day).filter(day=>(day.words||[]).length);
  data.printedPlans=data.printedPlans&&typeof data.printedPlans==='object'?data.printedPlans:{};
  // 恢复 11 月 19 日保存时已生成的 11 月 20 日原始 40 词；
  // 新增词只在展示时追加，绝不挤掉这份已经形成的记忆曲线清单。
  const previousRecord=(Array.isArray(data.records)?data.records:[]).find(record=>record?.date==='2026-11-19');
  const originalPlan=(previousRecord?.nextPlan||[]).map(item=>typeof item==='string'?{word:norm(item)}:{...item,word:norm(item?.word||'')}).filter(item=>item.word);
  if(originalPlan.length)data.printedPlans['2026-11-20']=originalPlan;
  data.customDateFixVersion=CUSTOM_DATE_FIX_VERSION;
  localStorage.setItem(KEY,JSON.stringify(data));
}
const PARENT_ADDITION_LEDGER_VERSION='2026-11-21-parent-additions-v1';
if(data.parentAdditionLedgerVersion!==PARENT_ADDITION_LEDGER_VERSION){
  const ledger=new Map();
  [...(data.parentAddedLedger||[]),...(data.customWords||[])].forEach(item=>{
    const word=norm(item?.word||''),date=item?.addedDate||'';
    if(word&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&(!ledger.has(word)||date<ledger.get(word)))ledger.set(word,date);
  });
  // 恢复本次家长已确认新增的 5 个词，防止旧版缓存丢失后每日数量被错误降回 40。
  ['wood','fabric','paper','plastic','metal'].forEach(word=>{if(!ledger.has(word))ledger.set(word,'2026-11-20');});
  data.parentAddedLedger=[...ledger.entries()].map(([word,addedDate])=>({word,addedDate}));
  data.parentAdditionLedgerVersion=PARENT_ADDITION_LEDGER_VERSION;
  localStorage.setItem(KEY,JSON.stringify(data));
}
const query=new URLSearchParams(location.search);
const reviewMode=query.get('mark')==='1';
// 平时打开页面远使用当天；只有打印作业的二码才固定到历史日期。
const queryDate=reviewMode&&/^\d{4}-\d{2}-\d{2}$/.test(query.get('date')||'')?query.get('date'):'';
let selectedDate='';
const realToday=()=>iso(new Date());
const queryItems=reviewMode?(query.get('items')||'').split('|').map(x=>x.trim()).filter(Boolean).map(raw=>({word:norm(raw.replace(/\*$/,'')),tag:'当日默写',...(raw.endsWith('*')?{starMeaning:true}:{})})).filter(x=>x.word):[];
data.printedPlans=data.printedPlans&&typeof data.printedPlans==='object'?data.printedPlans:{};
// 升级为“所有实际默写词均进入曲线”后，只清除尚未批改的未来预览，立即按新规则重算；已保存的历史批改绝不改动。
const ALL_DICTATED_WORDS_CURVE_VERSION='2026-11-28-all-dictated-words-v1';
if(data.allDictatedWordsCurveVersion!==ALL_DICTATED_WORDS_CURVE_VERSION){
  const completed=new Set((data.records||[]).filter(record=>record&&!record.seed).map(record=>record.date));
  Object.keys(data.printedPlans).forEach(date=>{if(date>=realToday()&&!completed.has(date))delete data.printedPlans[date];});
  (data.records||[]).forEach(record=>{
    const target=plus(record.date,1);
    if(target>=realToday()&&!completed.has(target))record.nextPlan=[];
  });
  data.allDictatedWordsCurveVersion=ALL_DICTATED_WORDS_CURVE_VERSION;
  localStorage.setItem(KEY,JSON.stringify(data));
}
// 历史错题本导入后，11 月 12 日若已被旧版本生成/打印，也必须重新按最新数据排复习词。
const HISTORICAL_ERROR_DATA_VERSION='2026-11-12-history-v2';
if(data.historicalErrorDataVersion!==HISTORICAL_ERROR_DATA_VERSION){
  delete data.printedPlans['2026-11-12'];
  data.historicalErrorDataVersion=HISTORICAL_ERROR_DATA_VERSION;
  localStorage.setItem(KEY,JSON.stringify(data));
}
data.studyShifts=Array.isArray(data.studyShifts)?data.studyShifts:[];
data.dayPreferences=data.dayPreferences&&typeof data.dayPreferences==='object'&&!Array.isArray(data.dayPreferences)?data.dayPreferences:{};
const dayPreference=date=>{
  const value=data.dayPreferences?.[date]||{};
  return {learn:value.learn!==false,dictate:value.dictate!==false};
};
const daysBetween=(from,to)=>Math.round((new Date(to+'T12:00:00')-new Date(from+'T12:00:00'))/86400000);
function shiftedMasterPlans(){
  const rules=[...data.studyShifts].filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x?.sourceDate||'')&&/^\d{4}-\d{2}-\d{2}$/.test(x?.actualDate||'')).sort((a,b)=>a.sourceDate.localeCompare(b.sourceDate));
  const bySource=new Map(rules.map(x=>[x.sourceDate,x]));
  let offset=0;
  return [...(window.MASTER_DAILY_PLAN||[])].sort((a,b)=>a.date.localeCompare(b.date)).map(plan=>{
    let effective=plus(plan.date,offset),rule=bySource.get(plan.date);
    if(rule){offset+=daysBetween(effective,rule.actualDate);effective=rule.actualDate;}
    return {...plan,date:effective,originalDate:plan.date};
  });
}
const sourceMasterPlans=()=>[...(data.curriculumPlan||[]),...shiftedMasterPlans()].sort((a,b)=>a.date.localeCompare(b.date));
function allMasterPlans(source=sourceMasterPlans()){
  const result=[];let lastFuture='';
  source.forEach(plan=>{
    for(let i=0;i<(plan.words||[]).length;i+=5){
    let effective=plan.date;
    if(lastFuture&&effective<=lastFuture)effective=plus(lastFuture,1);
    while(!dayPreference(effective).learn)effective=plus(effective,1);
    lastFuture=effective;
    result.push({...plan,words:plan.words.slice(i,i+5),date:effective,originalDate:plan.originalDate||plan.date});
    }
  });
  return result.sort((a,b)=>a.date.localeCompare(b.date));
}
const masterPlanFor=date=>allMasterPlans().find(x=>x.date===date);
const nextLearningPlanFor=date=>allMasterPlans().filter(x=>x.date>=date&&(x.words||[]).length).sort((a,b)=>a.date.localeCompare(b.date))[0]||null;
function restWeek(date){
  const monday=plus(date,-((new Date(date+'T12:00:00').getDay()+6)%7));
  return Array.from({length:7},(_,i)=>plus(monday,i)).filter(d=>!dayPreference(d).dictate);
}
function renderRestToggles(){
  const box=document.getElementById('restToggles');if(!box)return;
  box.innerHTML=[0,1].map(i=>{const date=plus(realToday(),i),pref=dayPreference(date);
    return '<label style="margin-right:14px"><input type="checkbox" data-rest-date="'+date+'" '+(pref.dictate?'checked':'')+'> '+(i?'明天':'今天')+'默写</label>';}).join('')+'<small>取消勾选=休息不默写</small>';
  box.querySelectorAll('[data-rest-date]').forEach(x=>x.onchange=()=>saveDayPreference(x.dataset.restDate,'dictate',x.checked));
}
function renderDaySchedule(){
  const box=$('dayScheduleList');if(!box)return;
  const start=realToday(),rows=[];
  for(let i=0;i<7;i++){
    const date=plus(start,i),pref=dayPreference(date),plan=masterPlanFor(date),words=(plan?.words||[]).slice(0,5).map(x=>escapeHtml(x.word)).join('、');
    rows.push('<div class="day-schedule-row"><b>'+escapeHtml(dateLabel(date))+'</b><label><input type="checkbox" data-day-preference="'+date+'" data-day-field="learn" '+(pref.learn?'checked':'')+'> 背新词</label><label><input type="checkbox" data-day-preference="'+date+'" data-day-field="dictate" '+(pref.dictate?'checked':'')+'> 默写</label><small>'+(words?'课程：'+words:(pref.learn?'复习日':'暂停新词，后续顺延'))+'</small></div>');
  }
  box.innerHTML='<p>本周已休 '+restWeek(start).length+' 天 · 下周已休 '+restWeek(plus(start,7)).length+' 天（每周最多 3 天）</p>'+rows.join('');
}
function saveDayPreference(date,field,checked){
  if(date<realToday())return alert('已过去的日期不能改安排；如需补批改，请在批改区选择该日期。');
  if(data.records.some(r=>!r.seed&&r.date===date)){
    renderDaySchedule();return alert('当天已批改，保留原安排。');
  }
  if(field==='dictate'&&!checked&&dayPreference(date).dictate&&restWeek(date).length>=3){
    renderDaySchedule();return alert('这周已选 3 天不默写。请先恢复其中一天，再调整日期。');
  }
  const previous=dayPreference(date);data.dayPreferences[date]={...previous,[field]:checked};
  if(data.dayPreferences[date].learn&&data.dayPreferences[date].dictate)delete data.dayPreferences[date];
  invalidateUncorrectedPlansFrom(date);save();selectedDate=realToday();fill();
  showSaveToast(checked?(field==='learn'?'已安排背新词。':'已安排默写。'):(field==='learn'?'当天不背新词，后续课程将自动顺延。':'当天不默写，已背的新词会留到下一次默写。'));
}
function renderStudyShiftHint(){
  const box=$('studyShiftHint');if(!box)return;
  const rows=(data.studyShifts||[]).sort((a,b)=>a.sourceDate.localeCompare(b.sourceDate));
  box.textContent=rows.length?rows.map(x=>`已顺延：${x.sourceDate} → ${x.actualDate}（之后课程已同步后移）`).join('；'):'没有待处理的顺延课程。';
}
function postponeStudyDay(){
  const source=$('postponeSourceDate')?.value,actual=$('postponeActualDate')?.value;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(source||'')||!/^\d{4}-\d{2}-\d{2}$/.test(actual||''))return alert('请先选择原计划日和实际学习日。');
  if(actual<source)return alert('实际学习日不能早于原计划日。');
  if(!(window.MASTER_DAILY_PLAN||[]).some(x=>x.date===source))return alert('该日期没有固定课程新词，不能顺延。');
  data.studyShifts=(data.studyShifts||[]).filter(x=>x.sourceDate!==source);
  data.studyShifts.push({sourceDate:source,actualDate:actual});
  invalidateUncorrectedFuturePlans(source);save();selectedDate=actual;fill();
  showSaveToast('已把 '+source+' 的 5 个新词顺延到 '+actual+'；其后课程已自动顺延。');
}
// 从 0 级、1 级和当前已学的 2 级教材整理出的长期复习池。它不等同于错题本：
// 所有已学词都会轮换出现，实际默写结果再决定之后的间隔与优先级。
const learnedVocabulary=()=>Array.isArray(window.LEARNED_VOCABULARY)?window.LEARNED_VOCABULARY:[];
// 这里只保留课程级别词表，供旧词轮换和来源分级使用；不读取“已掌握/未掌握”结论。
function curriculumWordCatalog(){
  const raw=window.MASTERY_BASELINE||{};
  const list=(level,key)=>Array.isArray(raw?.[level]?.[key])?raw[level][key].map(norm).filter(Boolean):[];
  const learned=new Set(['level0','level1','level2'].flatMap(level=>list(level,'learned')));
  return {learned};
}
const learnedWords=()=>[...new Set([
  ...learnedVocabulary().map(x=>norm(x.word||'')).filter(Boolean),
  ...curriculumWordCatalog().learned
])];
const KNOWN_HISTORICAL_ERRORS={
  leaves:{count:3,lastDate:'2026-11-11'},delicious:{count:8,lastDate:'2026-11-11'},pretty:{count:3,lastDate:'2026-11-11'},model:{count:3,lastDate:'2026-11-11'},
  chorus:{count:12,lastDate:'2026-11-11'},whose:{count:14,lastDate:'2026-11-11'},exercise:{count:21,lastDate:'2026-11-11'},phone:{count:14,lastDate:'2026-11-10'},postcard:{count:13,lastDate:'2026-11-10'}
  ,forest:{count:10,lastDate:'2026-11-10'},dress:{count:5,lastDate:'2026-11-10'},mountain:{count:5,lastDate:'2026-11-10'},collect:{count:11,lastDate:'2026-11-10'},holiday:{count:5,lastDate:'2026-11-09'},singer:{count:2,lastDate:'2026-11-09'},cheese:{count:9,lastDate:'2026-11-09'},trousers:{count:8,lastDate:'2026-11-09'},heart:{count:3,lastDate:'2026-11-08'},jellyfish:{count:2,lastDate:'2026-11-08'},trunks:{count:2,lastDate:'2026-11-08'}
  ,volcano:{count:2,lastDate:'2026-11-08'},enjoy:{count:4,lastDate:'2026-11-08'},bounce:{count:14,lastDate:'2026-11-08'},important:{count:15,lastDate:'2026-11-07'},triangle:{count:6,lastDate:'2026-11-07'},painting:{count:7,lastDate:'2026-11-07'},pineapple:{count:2,lastDate:'2026-11-07'},boots:{count:6,lastDate:'2026-11-07'},socks:{count:11,lastDate:'2026-11-07'},between:{count:9,lastDate:'2026-11-05'},stretch:{count:14,lastDate:'2026-11-04'}
  ,'in front of':{count:7,lastDate:'2026-11-03'},'sun cream':{count:5,lastDate:'2026-11-03'},touch:{count:9,lastDate:'2026-11-03'},'photo album':{count:2,lastDate:'2026-11-03'},muscle:{count:10,lastDate:'2026-11-02'},seek:{count:3,lastDate:'2026-11-02'},tidy:{count:6,lastDate:'2026-11-02'},sunglasses:{count:1,lastDate:'2026-11-02'},prepare:{count:12,lastDate:'2026-11-02'},point:{count:2,lastDate:'2026-11-02'},'pick up':{count:4,lastDate:'2026-11-02'}
  ,hall:{count:5,lastDate:'2026-11-01'},practise:{count:9,lastDate:'2026-11-01'},close:{count:13,lastDate:'2026-11-01'},'bus stop':{count:2,lastDate:'2026-10-31'},floor:{count:2,lastDate:'2026-10-31'},remember:{count:2,lastDate:'2026-10-31'},'listen to':{count:2,lastDate:'2026-10-31'},armchair:{count:2,lastDate:'2026-10-31'},television:{count:1,lastDate:'2026-10-31'},diet:{count:5,lastDate:'2026-10-31'},sofa:{count:1,lastDate:'2026-10-29'}
  ,bone:{count:5,lastDate:'2026-10-29'},hockey:{count:4,lastDate:'2026-10-29'},phrase:{count:13,lastDate:'2026-10-29'},'come from':{count:2,lastDate:'2026-10-28'},rhino:{count:11,lastDate:'2026-10-27'},difficult:{count:1,lastDate:'2026-10-27'},'community centre':{count:3,lastDate:'2026-10-26'},radio:{count:3,lastDate:'2026-10-26'},kick:{count:2,lastDate:'2026-10-26'},orange:{count:2,lastDate:'2026-10-26'},hit:{count:1,lastDate:'2026-10-24'}
  ,giraffe:{count:8,lastDate:'2026-10-24'},sausage:{count:14,lastDate:'2026-10-23'},juice:{count:5,lastDate:'2026-10-23'},lizard:{count:4,lastDate:'2026-10-23'},leave:{count:4,lastDate:'2026-10-23'},poem:{count:3,lastDate:'2026-10-22'},crocodile:{count:5,lastDate:'2026-10-22'},honey:{count:4,lastDate:'2026-10-21'},excited:{count:3,lastDate:'2026-10-21'},surprised:{count:3,lastDate:'2026-10-21'},hippo:{count:2,lastDate:'2026-10-21'},routine:{count:1,lastDate:'2026-10-21'},flamingo:{count:2,lastDate:'2026-10-20'},they:{count:3,lastDate:'2026-10-20'},penguin:{count:5,lastDate:'2026-10-19'},their:{count:10,lastDate:'2026-10-19'},neck:{count:4,lastDate:'2026-10-19'},elephant:{count:5,lastDate:'2026-10-18'},laugh:{count:7,lastDate:'2026-10-18'},town:{count:2,lastDate:'2026-10-18'},zebra:{count:2,lastDate:'2026-10-17'},'polar bear':{count:3,lastDate:'2026-10-17'}
  ,motorbike:{count:4,lastDate:'2026-10-15'},again:{count:4,lastDate:'2026-10-15'},lorry:{count:1,lastDate:'2026-10-14'},clothes:{count:7,lastDate:'2026-10-13'},scarecrow:{count:6,lastDate:'2026-10-13'},problem:{count:2,lastDate:'2026-10-13'},ugly:{count:2,lastDate:'2026-10-13'},favourite:{count:8,lastDate:'2026-10-13'},present:{count:4,lastDate:'2026-10-12'},potatoes:{count:2,lastDate:'2026-10-12'},breakfast:{count:7,lastDate:'2026-10-12'},dirty:{count:6,lastDate:'2026-10-07'},meatballs:{count:2,lastDate:'2026-10-07'},bite:{count:5,lastDate:'2026-10-07'},library:{count:4,lastDate:'2026-10-05'},salad:{count:2,lastDate:'2026-10-05'},chocolate:{count:2,lastDate:'2026-10-04'},lemonade:{count:2,lastDate:'2026-10-04'},young:{count:6,lastDate:'2026-10-03'},face:{count:2,lastDate:'2026-10-03'},friendly:{count:2,lastDate:'2026-10-03'},chicken:{count:2,lastDate:'2026-10-03'},hide:{count:4,lastDate:'2026-10-03'},head:{count:2,lastDate:'2026-10-03'},cousin:{count:8,lastDate:'2026-10-03'}
  ,funny:{count:3,lastDate:'2026-10-02'},tail:{count:1,lastDate:'2026-10-02'},grandmother:{count:1,lastDate:'2026-10-02'},happy:{count:1,lastDate:'2026-10-02'},mouse:{count:1,lastDate:'2026-10-02'},nice:{count:4,lastDate:'2026-10-01'},shout:{count:1,lastDate:'2026-10-01'},'t-shirt':{count:5,lastDate:'2026-10-01'},taste:{count:5,lastDate:'2026-10-01'},milk:{count:2,lastDate:'2026-10-01'},crayon:{count:3,lastDate:'2026-09-30'},donkey:{count:3,lastDate:'2026-09-29'},always:{count:2,lastDate:'2026-09-28'},quiet:{count:9,lastDate:'2026-09-27'},square:{count:3,lastDate:'2026-09-25'},brown:{count:2,lastDate:'2026-09-24'},first:{count:6,lastDate:'2026-09-24'}
  ,barn:{count:5,lastDate:'2026-09-23'},who:{count:1,lastDate:'2026-09-23'},knock:{count:7,lastDate:'2026-09-22'},white:{count:5,lastDate:'2026-09-22'},grey:{count:5,lastDate:'2026-09-22'},animal:{count:1,lastDate:'2026-09-22'},grandma:{count:1,lastDate:'2026-09-22'},rectangle:{count:4,lastDate:'2026-09-21'},circle:{count:2,lastDate:'2026-09-21'},share:{count:8,lastDate:'2026-09-21'},rubber:{count:2,lastDate:'2026-09-20'},kind:{count:2,lastDate:'2026-09-20'},work:{count:6,lastDate:'2026-09-20'},'hurry up':{count:2,lastDate:'2026-09-19'},friend:{count:2,lastDate:'2026-09-19'},walk:{count:8,lastDate:'2026-09-17'},clean:{count:9,lastDate:'2026-09-17'},sleep:{count:7,lastDate:'2026-09-17'},jeans:{count:8,lastDate:'2026-09-17'},together:{count:1,lastDate:'2026-09-16'},where:{count:2,lastDate:'2026-09-16'},shoes:{count:7,lastDate:'2026-09-16'},horse:{count:6,lastDate:'2026-09-16'},camera:{count:2,lastDate:'2026-09-15'},purple:{count:3,lastDate:'2026-09-15'},climb:{count:9,lastDate:'2026-09-15'},listen:{count:1,lastDate:'2026-09-15'},jacket:{count:6,lastDate:'2026-09-15'},jump:{count:3,lastDate:'2026-09-13'},wall:{count:1,lastDate:'2026-09-13'},duck:{count:3,lastDate:'2026-09-13'},eat:{count:1,lastDate:'2026-09-12'},'play the piano':{count:4,lastDate:'2026-09-12'},drink:{count:4,lastDate:'2026-09-12'},sheep:{count:2,lastDate:'2026-09-12'},kitchen:{count:2,lastDate:'2026-09-10'},flower:{count:2,lastDate:'2026-09-10'},teddy:{count:3,lastDate:'2026-09-09'},beautiful:{count:4,lastDate:'2026-09-09'},'take a photo':{count:3,lastDate:'2026-09-09'},beach:{count:2,lastDate:'2026-09-08'},bike:{count:5,lastDate:'2026-09-07'},train:{count:4,lastDate:'2026-09-07'},plane:{count:2,lastDate:'2026-09-07'},mouth:{count:4,lastDate:'2026-09-07'},'play basketball':{count:2,lastDate:'2026-09-07'},'fly a plane':{count:2,lastDate:'2026-09-07'},family:{count:2,lastDate:'2026-09-06'},playground:{count:3,lastDate:'2026-09-06'},small:{count:1,lastDate:'2026-09-06'},'catch a ball':{count:1,lastDate:'2026-09-06'},eye:{count:1,lastDate:'2026-09-06'},'board game':{count:1,lastDate:'2026-09-06'},mirror:{count:5,lastDate:'2026-09-05'},run:{count:1,lastDate:'2026-09-05'},garden:{count:2,lastDate:'2026-09-04'},clock:{count:4,lastDate:'2026-09-03'},short:{count:1,lastDate:'2026-09-03'},balloon:{count:1,lastDate:'2026-09-03'},sister:{count:3,lastDate:'2026-09-03'},long:{count:1,lastDate:'2026-09-02'},hair:{count:1,lastDate:'2026-09-01'},computer:{count:1,lastDate:'2026-08-31'},bathroom:{count:1,lastDate:'2026-08-31'},carrot:{count:3,lastDate:'2026-08-31'},beans:{count:2,lastDate:'2026-08-31'},six:{count:1,lastDate:'2026-08-30'},grapes:{count:2,lastDate:'2026-08-30'},bookcase:{count:1,lastDate:'2026-08-29'},mum:{count:1,lastDate:'2026-08-29'},hamburger:{count:1,lastDate:'2026-08-29'},nine:{count:1,lastDate:'2026-08-29'},banana:{count:1,lastDate:'2026-08-29'},brother:{count:1,lastDate:'2026-08-29'},classroom:{count:1,lastDate:'2026-08-29'},girl:{count:1,lastDate:'2026-08-29'},watermelon:{count:1,lastDate:'2026-08-29'},bus:{count:1,lastDate:'2026-08-29'}
};
function historicalErrors(){
  const imported=data.historicalErrors&&typeof data.historicalErrors==='object'?data.historicalErrors:{};
  const result={...KNOWN_HISTORICAL_ERRORS};
  Object.entries(imported).forEach(([word,value])=>{
    const key=norm(word),old=result[key]||{},item=typeof value==='number'?{count:value}:value||{};
    result[key]={count:Math.max(+old.count||0,+item.count||0),lastDate:item.lastDate||old.lastDate||''};
  });
  return result;
}
function baselineWords(targetDate,limit=12){
  const pool=learnedWords(); if(!pool.length)return [];
  // 用日期稳定轮换，保证同一天刷新页面不会变；约两周覆盖一轮，而非只复习错词。
  const day=Math.floor(new Date(targetDate+'T12:00:00').getTime()/86400000);
  const start=((day*limit)%pool.length+pool.length)%pool.length;
  return Array.from({length:Math.min(limit,pool.length)},(_,i)=>pool[(start+i)%pool.length]);
}
const formatItems=items=>(items||[]).map(x=>typeof x==='string'?x:[x.word,x.gloss||x.cn,x.ipa].filter(Boolean).join(' | ')).join('\n');
function planRuleIds(focus=''){
  const pairs=[['r 制','r_controlled'],['元音组合','vowel_teams'],['辅音连缀','blends'],['辅音母组合','blends'],['词尾','endings'],['音节','multisyllable'],['短语','phrases'],['视觉','irregular']];
  return [...new Set(pairs.filter(([key])=>focus.includes(key)).map(([,id])=>id))];
}
function updateMasterPlanHint(){
  const date=$('studyDate').value||realToday(), plan=masterPlanFor(date), next=nextLearningPlanFor(plus(date,1));
  $('masterPlanHint').innerHTML=plan
    ? `<b>今天固定新词：</b>${plan.words.map(x=>`<b>${escapeHtml(x.word)}</b>`).join('、')}。<br><b>明天预告：</b>${next?next.words.map(x=>`<b>${escapeHtml(x.word)}</b>`).join('、'):'明天是复习日'}。<br>今天重点：${escapeHtml(plan.focus)}。您只需在下方填写今天的错词。`
    : `今天是复习日：无需输入新词，只填写今天默写错误的词。${next?`下一次新词为 ${next.date}。`:''}`;
}
function renderFutureLearningPlans(date){
  const container=$('futurePlanList');
  if(!container)return;
  const plans=[],seen=new Set();let cursor=date,guard=0;
  while(plans.length<7&&guard++<120){
    const plan=masterPlanFor(cursor);
    if(plan?.words?.length&&!seen.has(plan.date)){plans.push(plan);seen.add(plan.date);}
    cursor=plus(cursor,1);
  }
  container.innerHTML=plans.length?plans.map((plan,index)=>{
    const chips=plan.words.map((x,i)=>'<span class="word-chip"><b>'+(i+1)+'.</b> '+highlightEnglish(x.word)+' <small class="chip-ipa">'+highlightIpa(itemFor(x.word).ipa)+'</small></span>').join('');
    return '<div class="future-plan-row"><span class="future-plan-date">'+dateLabel(plan.date)+'</span><span class="future-plan-words">'+plan.words.map(x=>escapeHtml(x.word)).join(' · ')+'</span></div>';
  }).join(''):'<p class="help">课程后续新词尚未录入。</p>';
}
function renderTodayWords(){
  const date=$('studyDate').value||realToday(), plan=masterPlanFor(date), tomorrow=masterPlanFor(plus(date,1))||nextLearningPlanFor(plus(date,1));
  const todayDate=$('todayWordDate'),todayChips=$('todayWordChips'),todayFocus=$('todayFocus'),tomorrowDate=$('tomorrowWordDate'),tomorrowChips=$('tomorrowWordChips'),tomorrowFocus=$('tomorrowFocus');
  if(todayDate&&todayChips&&todayFocus&&tomorrowDate&&tomorrowChips&&tomorrowFocus){
    todayDate.textContent=dateLabel(date)+'｜今天学习的 5 个新词';
    todayChips.innerHTML=plan?.words?.length?plan.words.map((x,i)=>'<span class="word-chip"><b>'+(i+1)+'.</b> '+highlightEnglish(x.word)+'</span>').join(''):'<span class="word-chip">今天为复习日：没有固定新词</span>';
    todayFocus.textContent=plan?.words?.length?'今天重点：'+(plan.focus||'按词块读、说、写。'):'今天先完成默写批改和复习即可。';
    const nextStudyDate=tomorrow?.date||plus(date,1),isTomorrow=nextStudyDate===plus(date,1);tomorrowDate.textContent=dateLabel(nextStudyDate)+'｜'+(isTomorrow?'明天准备学习的 5 个新词':'下一次准备学习的 5 个新词');
    tomorrowChips.innerHTML=tomorrow?.words?.length?tomorrow.words.map((x,i)=>'<span class="word-chip"><b>'+(i+1)+'.</b> '+highlightEnglish(x.word)+' <small class="chip-ipa">'+highlightIpa(itemFor(x.word).ipa)+'</small></span>').join(''):'<span class="word-chip">明天为复习日：没有固定新词</span>';
    tomorrowFocus.textContent=tomorrow?.words?.length?'明天重点：'+(tomorrow.focus||'按词块读、说、写。'):'';
  }
  renderFutureLearningPlans(date);
}

function fillMasterPlan(){
  const date=$('studyDate').value||realToday(), plan=masterPlanFor(date);
  if(!plan){$('newWords').value='今天是复习日（没有固定新词）';$('nextNewWords').value='';updateMasterPlanHint();renderTodayWords();return;}
  $('newWords').value=formatItems(plan.words);
  const next=nextLearningPlanFor(plus(date,1));
  $('nextNewWords').value=next?formatItems(next.words):'';
  updateMasterPlanHint();
  renderTodayWords();
}

const PATTERNS=[
  {id:'multisyllable',name:'多音节拆分',match:w=>['important','television','exercise','difficult','holiday','prepare','remember','practise','photo album','hockey','tidy'].some(x=>w.includes(x)),khan:'1-Syllable & 2-Syllable Words',why:'先拍音节，再用竖线把词块分开；这类错误说明完整词形还没稳定。',test:'给 prepare、holiday、difficult、remember 和一新词 volcano，要求先拍音节、画线、再写。4/5 才通过。'},
  {id:'magic_e',name:'Magic e 与长元音',match:w=>/(phone|close|bone|prepare|sausage)/.test(w),khan:'Final -e & Long Vowel Teams',why:'重点辨认 a_e、i_e、o_e、u_e：末尾 e 通常不发音，但让前面元音读字母音',test:'对比 cap/cape、kit/kite、hop/hope、cub/cube；每组能读、说规则、各写对1个词，4/4 才通过。'},
  {id:'vowel_teams',name:'元音组合与双元音',match:w=>/(seek|between|bounce|point|boots|trousers|painting|holiday|touch)/.test(w),khan:'Final -e & Long Vowel Teams',why:'重点辨认 ee/ea、ai/ay、oa/ow、oo、ou、oi/oy；一组合可能有不止一种常见读音',test:'写 ee、ai、ay、oa、ow、oo、ou、oi 八个组合；孩子说最常见音并读写 leaf、rain、day、boat、snow、book、house、coin 等陌生规律词，8/10 才通过。'},
  {id:'r_controlled',name:'r 控制元音',match:w=>/(shirt|skirt|shorts|armchair|floor|hockey)/.test(w),khan:'r-Controlled Vowels (ar, or, er, ir, ur)',why:'重点是 ar、or、er、ir、ur；r 会改变前面音。shirt/skirt 是 ir，shorts 是 or。',test:'把 bird、shirt、nurse、car、short 分类到 ir/ur/ar/or；圈组合、说常音、再听写 4 个词，4/5 才通过。'},
  {id:'blends',name:'辅音连缀与字母组合',match:w=>/(stretch|trousers|dress)/.test(w),khan:'Consonant Blends',why:'重点是 dr、str、tr：每个辅音都要听见、写全；stretch 还要留意末尾 tch。',test:'给 dr、str、tr、tch 共8项，让孩子圈出词块，再写 dress、stretch、trousers；7/8 才通过。'},
  {id:'ph',name:'ph 拼写规则（/f/）',match:w=>/(phone|phrase|photo)/.test(w),khan:'纸笔规则卡（可汗截图中没有专门 ph 课程）',why:'ph 常读 /f/，如 phone、photo、phrase，它不是辅音连缀，不能按拼音或普通 f 随意写。',test:'读 phone、photo、phrase，圈出 ph；再遮住拼写3个。当天、次日、第3天都对才稳定'},
  {id:'phrases',name:'短语空格与合词',match:w=>/(in front of|come from|pick up|listen to|bus stop|sun cream|photo album|postcard|armchair|sunglasses)/.test(w),khan:'1-Syllable & 2-Syllable Words',why:'短语看空格，复合词要看两个词块。',test:'各抽5个短语和5个复合词，只中文提示。短语看空格、复合词词块，9/10 才通过。'},
  {id:'endings',name:'词尾变化',match:w=>/(shorts|boots|sunglasses|painting)/.test(w),khan:'Inflectional Endings',why:'先写词根，再补 ses 或 ing，避免漏词尾。',test:'用 boot/short/paint 给3个新变化形式；能正确写 3/3 才通过。'},
  {id:'irregular',name:'不规则视觉拼写',match:w=>/(muscle|clothes|sausage|trousers)/.test(w),khan:'Sight Words',why:'这类词不能只靠拼读，需要看词形、分块和间隔复现。',test:'看词3秒后遮住书写；当天、次日、第3天和第7天都正确，才可出错误池。'}
];
const MASTERY=['hall','touch','bone','rhino','floor','armchair','hat','diet','close','phrase','hockey'];
// 已教材中近期出现过的词，用于最几天凑足40题；之后会逐步被真历史记录取代。
const BASE_REVIEW=['dress','shirt','skirt','shorts','boots','prepare','holiday','important','exercise','television','phone','close','bone','seek','between','stretch','trousers','bounce','point','touch','in front of','come from','pick up','listen to','bus stop','sun cream','sunglasses','postcard','armchair','painting','muscle','clothes','sausage','difficult','remember','practise','phrase','photo album','tidy','hockey'];
// 写纸需要词性。未能可靠判断的性留空，宁可由教材补充，也不错误词性教给孩子。
const POS_INFO={
  dress:'n.&v.',shirt:'n.',skirt:'n.',shorts:'n.',boots:'n.',photo:'n.',show:'n.&v.',model:'n.',singer:'n.',asleep:'adj.',
  grass:'n.',ground:'n.',lake:'n.',leaf:'n.',leaves:'n.',field:'n.',tractor:'n.',awake:'adj.',pretty:'adj.',naughty:'adj.',
  prepare:'v.',holiday:'n.',important:'adj.',exercise:'n.&v.',television:'n.',phone:'n.',close:'adj.&v.',bone:'n.',seek:'v.',between:'prep.&adv.',stretch:'v.',trousers:'n.',bounce:'v.',point:'n.&v.',touch:'v.',forest:'n.',cheese:'n.',collect:'v.',mountain:'n.',whose:'pron.',chorus:'n.',delicious:'adj.',
  'in front of':'prep.', 'come from':'phr.', 'pick up':'phr.', 'listen to':'phr.', 'bus stop':'n.', 'sun cream':'n.',sunglasses:'n.',postcard:'n.',armchair:'n.',painting:'n.',muscle:'n.',clothes:'n.',sausage:'n.',difficult:'adj.',remember:'v.',practise:'v.',phrase:'n.', 'photo album':'n.',tidy:'adj.&v.',hockey:'n.'
};
const SOUNDS=[
['规则地图：元音','oa / ow','/əʊ/','boat / snow','常见长 o；ow 在 cow 中读 /aʊ/。'],['规则地图：元音','长 a','ai / ay / a_e / eigh','rain / day / name / eight','ai 多在词中，ay 多在词尾；eigh 属进阶拼写。'],['规则地图：元音','长 e','ee / ea / e_e / ey / ie','see / leaf / these / key / field','ea 有例外，如 bread；先连例词学习。'],['规则地图：元音','长 i','i_e / igh / y / ie / i+nd','kite / light / my / pie / find','igh 常读 /aɪ/；i+nd 为常见词块辨认。'],['规则地图：元音','长 u','u_e / ue / ui / ew','cube / blue / fruit / new','可能读 /juː/ 或 /uː/，不要只背一条。'],['规则地图：元音','air are / ear ere','/eə/；/ɪə//eə/','hair / care；hear / here','进阶组合先连例词学习；不同口音会有差异。'],['规则地图：元音','au aw / al','/ɔː/','autumn / draw / ball','进阶组合；在错词出现后再专项练习。'],['规则地图：辅音','ph','/f/','phone / photo / phrase','ph 常读 /f/；当前阶段没有专门 ph 卡，用纸笔规则卡巩固。'],['规则地图：音节','闭音节 / 开音节 / 复合词','短元音 / 长元音','bag / be；bus stop / postcard','辅音堵住元音常为短音；元音在音节末为长音；复合词先拆两块。'],
['Consonant Digraphs','ch','/tʃ/','chair, stretch','两个字母合成一个音；可汗页会分别出现 Sounds: ch。'],['Consonant Digraphs','sh','/ʃ/','ship, shirt, shorts','两个字母合成“嘘”音；可汗页面会分别出现 Sounds: sh。'],['Consonant Digraphs','th','/θ/ 或 /ð/','thin / this','舌尖轻碰牙齿；同一组合有清浊两种常见音。'],['Consonant Digraphs','wh','/w/','what, when','常见读 /w/；who 是例外，单独记。'],['Consonant Blends','sk, st, sp, str, tr','各辅音都要发出来','skirt, stop, spring, stretch, trousers','不是一个新音，是几个辅音连续发；可汗示例含 st、sp、sk、sm、bl 等'],['Final -e & Long Vowel Teams','a_e / i_e / o_e','/eɪ/ /aɪ/ /əʊ/','name / kite / bone','末尾 e 通常不发音，让前面的音读字母音；可汗把它称为 The Magic E。'],['Final -e & Long Vowel Teams','ee / ea','/iː/','seek / leaf','长 e；ea 在少数词中例外，例如 bread。'],['Final -e & Long Vowel Teams','ai / ay','/eɪ/','rain / day','ai 常在词中，ay 常在词尾'],['Final -e & Long Vowel Teams','oa / ow','/əʊ/','boat / snow','oa 常读长 o；ow 在 cow 中读 /aʊ/要和例词一起辨认。'],['Final -e & Long Vowel Teams','oo','/uː/ 或 /ʊ/','boots / book','同一组合有两种常见音，须连例词一起记。'],['Final -e & Long Vowel Teams','ou / oi','/aʊ/ 或 /ʌ/；/ɔɪ/','bounce / touch；point','ou 有多种；oi 常读 /ɔɪ/。'],['r-Controlled Vowels','ar / or / er ir ur','/ɑː(r)/ /ɔː(r)/ /ɜː(r)/','car / short / shirt','r 会改变前面元音；可汗课程标题直接列出 ar or er ir ur。'],['Inflectional Endings','-ing / -ed / -s -es','/ɪŋ/；/t/ /d/ /ɪd/；/s/ /z/ /ɪz/','painting / jumped / boots','先写词根再加词尾；词尾发音由前一个音决定。']
];

// 常见教材词的“中 + 音标 + 词块”。家长若录入“文 | 中文 | 音标”，会优先采用长填写的信息。
const WORD_INFO={
  dress:['连衣裙；穿衣；打扮','/dres/','dr + e + ss'],shirt:['衬衫','/ʃɜːt/','sh + ir + t'],skirt:['裙子','/skɜːt/','sk + ir + t'],shorts:['短裤；短裙','/ʃɔːts/','sh + or + t + s'],boots:['靴子','/buːts/','oo + t + s'],
  photo:['照片','/ˈfəʊtəʊ/','ph + o + to'],show:['展示；表演','/ʃəʊ/','sh + ow'],model:['模型；模特','/ˈmɒd(ə)l/','mod + el'],singer:['歌手','/ˈsɪŋə(r)/','sing + er'],asleep:['睡着的','/əˈsliːp/','a + sleep'],
  prepare:['准备','/prɪˈpeə(r)/','pre + pare'],holiday:['假期；节日','/ˈhɒlədeɪ/','hol + i + day'],important:['重要的','/ɪmˈpɔːt(ə)nt/','im + por + tant'],exercise:['练习；锻炼','/ˈeksəsaɪz/','ex + er + cise'],television:['电视；电视机','/ˈtelɪvɪʒ(ə)n/','tel + e + vi + sion'],phone:['电话','/fəʊn/','ph + o_e'],close:['关闭的；关闭','/kləʊz/','cl + o_e'],bone:['骨头','/bəʊn/','o_e'],seek:['寻找；追求','/siːk/','ee'],between:['在……之间','/bɪˈtwiːn/','be + tween'],stretch:['拉伸；伸展','/stretʃ/','str + e + tch'],trousers:['裤子','/ˈtraʊzəz/','tr + ou + s + ers'],bounce:['弹跳','/baʊns/','ou + nce'],point:['点；分数','/pɔɪnt/','oi + nt'],touch:['触摸','/tʌtʃ/','ou + tch'],forest:['森林','/ˈfɒrɪst/','for + est'],cheese:['奶酪','/tʃiːz/','ch + ee + se'],collect:['收集；收取','/kəˈlekt/','col + lect'],mountain:['山','/ˈmaʊntən/','moun + tain'],whose:['谁的','/huːz/','wh + ose'],chorus:['合唱','/ˈkɔːrəs/','chor + us'],delicious:['美味的；可口的','/dɪˈlɪʃəs/','de + li + cious'],
  'in front of':['在……前面','/ɪn frʌnt ɒv/','短语：in + front + of'],'come from':['来自……','/kʌm frɒm/','短语：come + from'],'pick up':['捡起','/pɪk ʌp/','短语：pick + up'],'listen to':['（注意地）听；倾听','/ˈlɪsən tuː/','短语：listen + to'],'bus stop':['公交汽车站','/bʌs stɒp/','复合词：bus + stop'],'sun cream':['防晒霜','/sʌn kriːm/','复合词：sun + cream'],'sunglasses':['太阳镜','/ˈsʌnɡlɑːsɪz/','复合词：sun + glasses'],'postcard':['明信片','/ˈpəʊstkɑːd/','复合词：post + card'],'armchair':['单人沙发；扶手椅','/ˈɑːmtʃeə(r)/','复合词：arm + chair'],'photo album':['相簿','/ˈfəʊtəʊ ˈælbəm/','短语：photo + album'],painting:['（正在）绘画','/ˈpeɪntɪŋ/','ai + nt + ing'],muscle:['肌肉','/ˈmʌs(ə)l/','不规则视觉词'],clothes:['衣服','/kləʊðz/','cl + o + th + es'],sausage:['香肠','/ˈsɒsɪdʒ/','sau + sage'],difficult:['困难的','/ˈdɪfɪkəlt/','dif + fi + cult'],remember:['记得；回忆起','/rɪˈmembə(r)/','re + mem + ber'],practise:['练习','/ˈpræktɪs/','prac + tise'],phrase:['短语','/freɪz/','ph + r + a_e'],tidy:['整洁的；整理','/ˈtaɪdi/','i + dy'],hockey:['曲棍球；冰上曲棍球','/ˈhɒki/','ho + ckey'],
  leaves:['叶子（复数）','/liːvz/','lea + ves'],pretty:['漂亮的','/ˈprɪti/','pre + tty'],heart:['心脏；心','/hɑːt/','hea + rt'],jellyfish:['水母','/ˈdʒelifɪʃ/','jelly + fish'],trunks:['象鼻；树干','/trʌŋks/','tr + unks'],volcano:['火山','/vɒlˈkeɪnəʊ/','vol + ca + no'],enjoy:['享受；喜欢','/ɪnˈdʒɔɪ/','en + joy'],triangle:['三角形','/ˈtraɪæŋɡ(ə)l/','tri + angle'],pineapple:['菠萝','/ˈpaɪnæp(ə)l/','pine + apple'],hall:['大厅；走廊','/hɔːl/','h + all'],floor:['地板；楼层','/flɔː(r)/','fl + oor'],diet:['日常饮食；节食','/ˈdaɪət/','di + et'],sofa:['沙发','/ˈsəʊfə/','so + fa'],rhino:['犀牛','/ˈraɪnəʊ/','rhi + no'],'community centre':['社区中心','/kəˈmjuːnəti ˈsentə(r)/','community + centre'],radio:['收音机；广播','/ˈreɪdiəʊ/','ra + di + o'],kick:['踢','/kɪk/','k + i + ck'],hit:['击；打','/hɪt/','h + i + t'],giraffe:['长颈鹿','/dʒəˈrɑːf/','gi + raffe'],juice:['果汁','/dʒuːs/','j + uice'],lizard:['蜥蜴','/ˈlɪzəd/','li + zard'],leave:['离开；叶子','/liːv/','lea + ve'],poem:['诗','/ˈpəʊɪm/','po + em'],crocodile:['鳄鱼','/ˈkrɒkədaɪl/','cro + co + dile'],excited:['兴奋的','/ɪkˈsaɪtɪd/','ex + cit + ed'],surprised:['惊讶的','/səˈpraɪzd/','sur + prised'],hippo:['河马','/ˈhɪpəʊ/','hip + po'],routine:['日常安排；惯例','/ruːˈtiːn/','rou + tine'],flamingo:['火烈鸟','/fləˈmɪŋɡəʊ/','fla + min + go'],they:['他们；她们；它们','/ðeɪ/','th + ey'],penguin:['企鹅','/ˈpeŋɡwɪn/','pen + guin'],their:['他们的；她们的；它们的','/ðeə(r)/','th + eir'],neck:['脖子','/nek/','n + e + ck'],elephant:['大象','/ˈelɪfənt/','el + e + phant'],town:['城镇','/taʊn/','t + own'],zebra:['斑马','/ˈzebrə/','ze + bra'],'polar bear':['北极熊','/ˈpəʊlə ˈbeə(r)/','polar + bear'],motorbike:['摩托车','/ˈməʊtəbaɪk/','motor + bike'],again:['再一次','/əˈɡen/','a + gain'],lorry:['卡车','/ˈlɒri/','lor + ry'],scarecrow:['稻草人','/ˈskeəkrəʊ/','scare + crow'],ugly:['丑的；难看的','/ˈʌɡli/','ug + ly'],favourite:['最喜欢的','/ˈfeɪvərɪt/','fa + vour + ite'],present:['礼物；现在的','/ˈpreznt/','pre + sent'],potatoes:['土豆（复数）','/pəˈteɪtəʊz/','po + ta + toes'],breakfast:['早餐','/ˈbrekfəst/','break + fast'],dirty:['脏的','/ˈdɜːti/','dir + ty'],bite:['咬；一口','/baɪt/','b + i_e'],library:['图书馆','/ˈlaɪbrəri/','li + bra + ry'],salad:['沙拉','/ˈsæləd/','sal + ad'],lemonade:['柠檬水','/ˌleməˈneɪd/','lem + on + ade'],friendly:['友好的','/ˈfrendli/','friend + ly'],chicken:['鸡；鸡肉','/ˈtʃɪkɪn/','ch + i + cken'],head:['头','/hed/','h + ea + d'],shout:['喊叫','/ʃaʊt/','sh + out'],taste:['味道；品尝','/teɪst/','t + a_e + st'],milk:['牛奶','/mɪlk/','m + i + lk'],crayon:['蜡笔','/ˈkreɪɒn/','cr + ay + on'],donkey:['驴','/ˈdɒŋki/','don + key'],always:['总是','/ˈɔːlweɪz/','al + ways'],quiet:['安静的','/ˈkwaɪət/','qui + et'],square:['正方形；广场','/skweə(r)/','squ + are'],who:['谁','/huː/','wh + o'],knock:['敲；击','/nɒk/','kn + ock'],white:['白色的','/waɪt/','wh + i_e'],grandma:['奶奶；外婆','/ˈɡrænmɑː/','grand + ma'],rectangle:['长方形','/ˈrektæŋɡl/','rect + angle'],circle:['圆；圆形','/ˈsɜːk(ə)l/','cir + cle'],kind:['友好的；种类','/kaɪnd/','k + ind'],where:['哪里','/weə(r)/','wh + ere'],six:['六','/sɪks/','s + i + x'],nine:['九','/naɪn/','n + i_e + ne']
};
const RULE_DETAILS={
  r_controlled:'r 控制元音：圈 ar / or / er / ir / ur；shirt、skirt 的 ir 常读 /ɜː/，shorts 的 or 常读 /ɔː/。',
  vowel_teams:'元音组合：把组合整体圈出；同一组合可能不止一种读音，必须“组合 + 音标 + 例词”一起记。',
  magic_e:'Magic e：末尾 e 通常不发音，让前面的元音读字母音，例如 phone /fəʊn/、bone /bəʊn/。',
  blends:'辅音连缀/组合：dr、sk、str、tr 中每个辅音都要听到；sh、tch 是整体音。',
  ph:'ph：在 phone、photo、phrase 中 ph 通常读 /f/。',
  endings:'词尾：先写词根，再写 -s / -es / -ing例如 boot → boots，paint → painting',
  multisyllable:'多音节：先拍音节、画竖线，再写完整词；不要只凭感觉拼整词。',
  phrases:'短语与复合词：短语看空格，复合词看两个小词块。',
  irregular:'不规则视觉拼写：不能只靠规则，要看词形、分块按间隔复写。',
  video48:'按48音标：20元音+28辅音。er/ir/ur重读/ɜː(r)/、非重读/ə(r)/；ea重读常/iː/、非重读或特殊组合/e/；a在(辅)+a+辅中/æ/、a+辅+不发音e读字母本音/eɪ/；c在i,e,y前/s/否则/k/；ch常/tʃ/、与oo或o,u等元音前/k/；wh在o前/h/否则/w/；kn中k不发音；wr中w不发音；th词首/词中常/θ/、虚词及非重读部分常/ð/；s在浊辅音或两元音间常/z/；x常/ks/、重读元音前/gz/。'
};
const WEEK=['星期日','星期一','星期二','星期三','星期四','星期五','星期六'];

const CLOUD_SYNC={url:'https://hafdtxwbnzoezxsqyaqn.supabase.co',key:'sb_publishable_7aDPR81-sJG4-SKtqj888w_C1N2TnYB',table:'learning_sync',sessionKey:'phonics-cloud-session-v1'};
let cloudSession=null,cloudReady=false,cloudRecoveryMode=false;
function syncTimeText(value){if(!value)return '尚未同步';const date=new Date(value);return Number.isNaN(date.getTime())?'尚未同步':date.toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});}
function renderRecoveryActions(){
  const existing=$('recoveryActions');if(existing)existing.remove();
  if(!data.recoveryWarning)return;
  const notice=$('dataNotice');if(!notice)return;
  const box=document.createElement('div');box.id='recoveryActions';box.className='actions';
  const raw=localStorage.getItem(CORRUPT_BACKUP_KEY);
  box.innerHTML=`${raw?'<button type="button" class="secondary compact" id="downloadCorruptBackup">下载损坏数据副本</button>':''}<button type="button" class="secondary compact" id="clearRecoveryNotice">关闭此提示</button>`;
  notice.insertAdjacentElement('afterend',box);
  if(raw)$('downloadCorruptBackup').onclick=()=>{const blob=new Blob([raw],{type:'application/json'}),link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='英语拼读_损坏数据副本.json';link.click();URL.revokeObjectURL(link.href);};
  $('clearRecoveryNotice').onclick=()=>{delete data.recoveryWarning;localStorage.removeItem(CORRUPT_BACKUP_KEY);localStorage.removeItem(CORRUPT_BACKUP_KEY+'-at');save();updateSyncNotice();};
}
function updateSyncNotice(){const notice=$('dataNotice');if(!notice)return;const warning=data.recoveryWarning?' '+data.recoveryWarning:'';if(cloudSession&&cloudUserId()){const pending=data.cloudPending?' 本机已保存，正在等待网络恢复后自动重试。':'';notice.textContent='☁ 云端同步已开启：每次保存会自动上传。最近同步：'+syncTimeText(data.cloudLastSyncAt||data.cloudUpdatedAt)+'。'+pending+warning;notice.classList.add('cloud-notice');}else{notice.textContent='数据目前仅保存在本机浏览器；登录云端同步后，保存会自动上传。'+warning;notice.classList.remove('cloud-notice');}renderRecoveryActions();}
function cloudStatus(text,tone=''){const el=$('cloudStatus');if(el){el.textContent=text;el.className='cloud-status '+tone;}updateSyncNotice();}
function decodeJwt(token){try{return JSON.parse(decodeURIComponent(escape(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')))));}catch{return null;}}
function readCloudSession(){const hash=new URLSearchParams(location.hash.slice(1));cloudRecoveryMode=hash.get('type')==='recovery';const token=hash.get('access_token'),refresh=hash.get('refresh_token');if(token){const session={access_token:token,refresh_token:refresh||'',user:decodeJwt(token),savedAt:Date.now()};localStorage.setItem(CLOUD_SYNC.sessionKey,JSON.stringify(session));history.replaceState(null,'',location.pathname+location.search);return session;}try{return JSON.parse(localStorage.getItem(CLOUD_SYNC.sessionKey)||'null');}catch{return null;}}
function cloudTokenExpired(){const exp=decodeJwt(cloudSession?.access_token||'')?.exp;return !!exp&&Date.now()>=((exp-30)*1000);}
function expireCloudSession(){localStorage.removeItem(CLOUD_SYNC.sessionKey);cloudSession=null;renderCloudControls();cloudStatus('登录已过期，请重新用密码登录；本机学习记录不会丢失。','warn');}
async function refreshCloudSession(){if(!cloudSession?.refresh_token)return false;try{const response=await fetch(CLOUD_SYNC.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:CLOUD_SYNC.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:cloudSession.refresh_token})});if(!response.ok){expireCloudSession();return false;}const payload=await response.json();cloudSession={access_token:payload.access_token,refresh_token:payload.refresh_token||cloudSession.refresh_token,user:decodeJwt(payload.access_token),savedAt:Date.now()};localStorage.setItem(CLOUD_SYNC.sessionKey,JSON.stringify(cloudSession));return true;}catch{return false;}}
async function cloudRequest(path,options={},retried=false){if(!path.startsWith('/auth/v1/token')&&cloudSession&&cloudTokenExpired())await refreshCloudSession();const headers={apikey:CLOUD_SYNC.key,'Content-Type':'application/json',...(options.headers||{})};if(cloudSession?.access_token)headers.Authorization='Bearer '+cloudSession.access_token;const response=await fetch(CLOUD_SYNC.url+path,{...options,headers});const body=await response.text();if(!response.ok){if(!retried&&/JWT expired|invalid jwt|token.*expired/i.test(body)&&await refreshCloudSession())return cloudRequest(path,options,true);if(/JWT expired|invalid jwt|token.*expired/i.test(body))expireCloudSession();throw new Error(body.slice(0,180)||'云端服务暂不可用');}return body?JSON.parse(body):null;}
function cloudUserId(){return cloudSession?.user?.sub||decodeJwt(cloudSession?.access_token||'')?.sub||'';}
function mountCloudSync(){
  const notice=document.querySelector('.notice');if(!notice||$('cloudSync'))return;
  const box=document.createElement('section');box.className='cloud-sync';box.id='cloudSync';
  box.innerHTML='<div><b>☁ 云端同步</b><span id="cloudStatus" class="cloud-status">未登录：手机和电脑使用同一邮箱即可同步。</span></div><div id="cloudControls" class="cloud-controls"></div>';
  notice.insertAdjacentElement('afterend',box);
  renderCloudControls();
}
function renderCloudControls(){
  const controls=$('cloudControls');if(!controls)return;
  if(cloudSession&&cloudUserId()){
    if(cloudRecoveryMode){
      controls.innerHTML='<input id="cloudNewPassword" type="password" autocomplete="new-password" placeholder="设置新密码（至少 8 位）" aria-label="新密码"><button type="button" class="secondary compact" id="cloudSavePassword">保存新密码</button>';
      $('cloudSavePassword').onclick=cloudSaveNewPassword;return;
    }
    const email=cloudSession.user?.email||'已登录';
    controls.innerHTML='<span class="cloud-email">已登录：'+escapeHtml(email)+'</span><button type="button" class="secondary compact" id="cloudPull">下载云端记录</button><button type="button" class="secondary compact" id="cloudPush">上传本机记录</button><button type="button" class="secondary compact" id="cloudBackup">选择备份上传</button><input id="cloudBackupFile" type="file" accept="application/json,.json" hidden><button type="button" class="secondary compact" id="cloudSignOut">退出</button>';
    $('cloudPull').onclick=()=>cloudPull();$('cloudPush').onclick=()=>cloudPush();$('cloudBackup').onclick=()=>$('cloudBackupFile').click();$('cloudBackupFile').onchange=cloudUploadBackup;$('cloudSignOut').onclick=()=>{localStorage.removeItem(CLOUD_SYNC.sessionKey);cloudSession=null;renderCloudControls();cloudStatus('已退出；本机记录不会删除。');};
  }else{
    controls.innerHTML='<input id="cloudEmail" type="email" inputmode="email" autocomplete="email" placeholder="家长邮箱" aria-label="家长邮箱"><input id="cloudPassword" type="password" autocomplete="current-password" placeholder="设置或输入密码（至少 8 位）" aria-label="云同步密码"><button type="button" class="secondary compact" id="cloudPasswordLogin">密码登录</button><button type="button" class="secondary compact" id="cloudSignUp">首次注册</button>';
    $('cloudPasswordLogin').onclick=()=>cloudPasswordAuth('login');
    $('cloudSignUp').onclick=()=>cloudPasswordAuth('signup');
    const recover=document.createElement('button');recover.type='button';recover.className='secondary compact';recover.id='cloudRecover';recover.textContent='设置/找回密码';controls.appendChild(recover);recover.onclick=sendCloudRecovery;
  }
}
async function sendCloudRecovery(){
  const email=String($('cloudEmail')?.value||'').trim();
  if(!/^\S+@\S+\.\S+$/.test(email)){cloudStatus('请填写正确的邮箱。','warn');return;}
  try{
    cloudStatus('正在发送设置密码邮件…');
    await cloudRequest('/auth/v1/recover',{method:'POST',body:JSON.stringify({email,redirect_to:location.origin+location.pathname})});
    cloudStatus('邮件已发送；请打开邮件链接并设置新密码。','ok');
  }catch(err){cloudStatus(String(err.message||'').includes('over_email_send_rate_limit')?'邮件额度已用完，请约一小时后再试。':'发送失败：'+err.message,'warn');}
}
async function cloudSaveNewPassword(){
  const password=String($('cloudNewPassword')?.value||'');
  if(password.length<8){cloudStatus('密码至少需要 8 位。','warn');return;}
  try{
    await cloudRequest('/auth/v1/user',{method:'PUT',body:JSON.stringify({password})});
    cloudRecoveryMode=false;renderCloudControls();cloudStatus('新密码已保存。首次请点击“上传本机记录”。','ok');
  }catch(err){cloudStatus('保存新密码失败：'+err.message,'warn');}
}
async function cloudPasswordAuth(mode){
  const email=String($('cloudEmail')?.value||'').trim(),password=String($('cloudPassword')?.value||'');
  if(!/^\S+@\S+\.\S+$/.test(email)){cloudStatus('请填写正确的邮箱。','warn');return;}
  if(password.length<8){cloudStatus('密码至少需要 8 位。','warn');return;}
  try{
    cloudStatus(mode==='signup'?'正在创建账号…':'正在登录…');
    const path=mode==='signup'?'/auth/v1/signup':'/auth/v1/token?grant_type=password';
    const body=mode==='signup'?{email,password,options:{emailRedirectTo:location.origin+location.pathname}}:{email,password};
    const result=await cloudRequest(path,{method:'POST',body:JSON.stringify(body)});
    if(result.access_token){
      cloudSession={access_token:result.access_token,refresh_token:result.refresh_token||'',user:result.user||decodeJwt(result.access_token),savedAt:Date.now()};
      localStorage.setItem(CLOUD_SYNC.sessionKey,JSON.stringify(cloudSession));
      renderCloudControls();cloudStatus('登录成功。首次请点击“上传本机记录”。','ok');
    }else if(mode==='signup'){
      cloudStatus('账号已创建；请在邮箱完成一次验证，然后返回此页使用密码登录。','ok');
    }
  }catch(err){
    const message=String(err.message||'');
    cloudStatus(message.includes('over_email_send_rate_limit')?'验证邮件额度已用完，请约一小时后再首次注册。':(mode==='login'?'登录失败，请核对邮箱和密码。':'注册失败：'+message),'warn');
  }
}
async function sendCloudLink(){
  const email=String($('cloudEmail').value||'').trim();
  if(!/^\S+@\S+\.\S+$/.test(email)){cloudStatus('请先填写正确的邮箱。','warn');return;}
  try{
    cloudStatus('正在发送登录链接…');
    await cloudRequest('/auth/v1/otp',{method:'POST',body:JSON.stringify({email,create_user:true,options:{emailRedirectTo:location.origin+location.pathname}})});
    cloudStatus('链接已发送到邮箱；请在本设备打开邮件中的链接。','ok');
  }catch(err){cloudStatus('暂未能发送：'+err.message,'warn');}
}
async function cloudUploadBackup(event){
  const file=event.target.files?.[0];if(!file)return;
  const reader=new FileReader();
  reader.onload=async()=>{
    try{
      const candidate=normalizeBackup(JSON.parse(String(reader.result||'')));
      if(!confirm(`将上传备份中的 ${candidate.records.length} 天记录，并以它作为云端初始数据。是否继续？`))return;
      data=candidate;selectedDate=realToday();fill();await cloudPush('备份已上传到云端。');
    }catch(err){cloudStatus('备份文件无法读取：'+(err.message||'格式不正确'),'warn');}
    finally{event.target.value='';}
  };
  reader.readAsText(file);
}
async function cloudPush(successMessage='已同步到云端。'){
  if(!cloudUserId()){cloudStatus('请先用邮箱登录。','warn');return;}
  try{
    cloudStatus('正在上传…');
    data.cloudUpdatedAt=new Date().toISOString();
    localStorage.setItem(KEY,JSON.stringify(data));
    await cloudRequest('/rest/v1/'+CLOUD_SYNC.table,{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({user_id:cloudUserId(),payload:data,updated_at:data.cloudUpdatedAt})});
    data.cloudLastSyncAt=new Date().toISOString();data.cloudPending=false;localStorage.setItem(KEY,JSON.stringify(data));
    cloudStatus(successMessage+' 最近同步：'+syncTimeText(data.cloudLastSyncAt)+'。','ok');
  }catch(err){data.cloudPending=true;localStorage.setItem(KEY,JSON.stringify(data));cloudStatus('上传失败，但本机记录已保存；网络恢复后会自动重试。'+String(err.message||'未知错误').replace(/\\s+/g,' ').slice(0,160),'warn');console.warn(err);}
}
async function cloudPull(){
  if(!cloudUserId())return;
  try{
    cloudStatus('正在读取云端记录…');
    const rows=await cloudRequest('/rest/v1/'+CLOUD_SYNC.table+'?user_id=eq.'+encodeURIComponent(cloudUserId())+'&select=payload,updated_at');
    if(!rows?.length){cloudStatus('云端还没有记录，请先在一台设备点击“上传本机记录”。','warn');return;}
    if(!confirm('将用云端记录覆盖本机记录。本机当前数据会被替换，是否继续？'))return;
    data=normalizeBackup(rows[0].payload);data.cloudUpdatedAt=rows[0].updated_at||'';
    localStorage.setItem(KEY,JSON.stringify(data));selectedDate=realToday();fill();
    cloudStatus('已下载云端记录；之后每次保存会自动上传。','ok');updateSyncNotice();
  }catch(err){cloudStatus('读取失败：'+String(err.message||'未知错误').slice(0,200),'warn');console.warn(err);}
}
function queueCloudPush(){if(cloudSession&&cloudUserId())setTimeout(()=>cloudPush(),80);}
window.addEventListener('online',()=>{if(cloudSession&&cloudUserId()&&data.cloudPending)cloudPush('网络已恢复，已同步到云端。');});
async function setupCloudSync(){
  mountCloudSync();cloudSession=readCloudSession();renderCloudControls();updateSyncNotice();
  if(cloudSession&&cloudTokenExpired()&&!(await refreshCloudSession())){cloudReady=true;return;}
  renderCloudControls();
  if(cloudSession&&cloudUserId())cloudStatus(data.cloudLastSyncAt?'云端同步已开启。':'已登录：首次请选择“上传本机记录”或“下载云端记录”。','ok');
  cloudReady=true;
}
const AUTO_BACKUP_KEY=KEY+'-auto-backups-v1';
function saveAutomaticBackup(){
  try{
    const snapshots=JSON.parse(localStorage.getItem(AUTO_BACKUP_KEY)||'[]');
    snapshots.unshift({at:new Date().toISOString(),payload:JSON.parse(JSON.stringify(data))});
    localStorage.setItem(AUTO_BACKUP_KEY,JSON.stringify(snapshots.slice(0,5)));
    data.autoBackupCount=Math.min(snapshots.length,5);
  }catch(err){console.warn('自动备份未完成',err);}
}
function save(){
  data.localSavedAt=new Date().toISOString();
  if(cloudSession&&cloudUserId())data.cloudPending=true;
  saveAutomaticBackup();
  localStorage.setItem(KEY,JSON.stringify(data));queueCloudPush();
}
const DRAFT_KEY='phonics-helper-draft-v1';function childName(){return String(data.profile?.childName||'').trim();}function saveDraft(){const {target}=currentPlan();localStorage.setItem(DRAFT_KEY,JSON.stringify({date:target,errors:$('errorWords').value,khan:'',letterErrors:letterErrorsFromDom(),meaningErrors:meaningErrorsFromDom()}));}function clearDraft(){localStorage.removeItem(DRAFT_KEY);try{sessionStorage.removeItem(DRAFT_KEY);}catch{}}function renderDiagnostics(){const box=$('diagnosticContent');if(!box)return;const plans=allMasterPlans().map(x=>x.date).filter(Boolean).sort(),build=document.documentElement.dataset.build||'未知';box.textContent=`网页版本：${build}｜学习记录：${data.records.length} 天｜课程覆盖至：${plans.at(-1)||'未设置'}｜手动导出：${data.lastBackupAt||'尚未导出'}｜本机自动保留：${data.autoBackupCount||0} 份。`;}
let englishVoices=[];
let activePronunciationAudio=null;
const pronunciationAudioCache=new Map();
function refreshEnglishVoices(){try{englishVoices=(window.speechSynthesis?.getVoices?.()||[]).filter(voice=>/^en(?:-|_)/i.test(voice.lang||''));}catch{englishVoices=[];}}
if('speechSynthesis' in window){refreshEnglishVoices();window.speechSynthesis.onvoiceschanged=refreshEnglishVoices;}
function preferredEnglishVoice(){refreshEnglishVoices();return englishVoices.find(voice=>/en[-_]gb/i.test(voice.lang||''))||englishVoices.find(voice=>/en[-_]us/i.test(voice.lang||''))||englishVoices[0]||null;}
function playableAudioUrl(value){const url=String(value||'').trim();return url?(url.startsWith('//')?'https:'+url:url):'';}
async function fetchPronunciationAudio(word){
  const key=norm(word);if(pronunciationAudioCache.has(key))return pronunciationAudioCache.get(key);
  if(key.includes(' ')){pronunciationAudioCache.set(key,'');return '';}
  try{const response=await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(key),{signal:AbortSignal.timeout(5000)});if(!response.ok)throw new Error('not found');const entries=await response.json();const phonetics=(entries||[]).flatMap(entry=>entry.phonetics||[]);const uk=phonetics.find(item=>/[_-]uk[_-]|uk\.mp3|en-uk|_gb[_-]|gb\.mp3/i.test(String(item.audio||'')))?.audio;const audio=playableAudioUrl(uk||phonetics.find(item=>item.audio)?.audio);pronunciationAudioCache.set(key,audio||'');return audio||'';}catch{pronunciationAudioCache.set(key,'');return '';}}
function playPronunciationAudio(url,word,onFailure,rate=1,onEnded){
  if(!url)return false;
  try{activePronunciationAudio?.pause?.();const audio=new Audio(url);activePronunciationAudio=audio;let failed=false;const fail=()=>{if(failed)return;failed=true;showActionToast('英语发音暂不可用；请检查网络或手机媒体音量。');onFailure?.();};audio.preload='auto';try{audio.playbackRate=rate||1;}catch{}audio.onplay=()=>showActionToast('正在播放英语发音：'+word);audio.onerror=fail;if(onEnded)audio.onended=onEnded;audio.play().catch(fail);return true;}catch{return false;}
}
function mobileDirectPronunciationUrl(text){
  const word=String(text||'').trim();if(!word||word.length>160)return '';
  // 鸿蒙/安卓浏览器须在点按瞬间调用 audio.play()；此接口可直接按英文词或短语朗读。
  // type=1 为英式发音（type=2 是美式），只作兜底
  return 'https://dict.youdao.com/dictvoice?audio='+encodeURIComponent(word)+'&type=1';
}
function isMobileBrowser(){return /HarmonyOS|Huawei|Android|Mobile|iPhone|iPad/i.test(navigator.userAgent||'');}
// 英式朗读音频：862词预生成（en-GB），分32包懒加载，点到哪包加载哪包；
// 加载失败时兜底有道英式接口/系统英式语音，不再走美式路径。
const gbAudioShardPromises=new Map();
function gbAudioKey(text){
  const key=norm(text);
  if(window.GB_AUDIO_INDEX&&Object.hasOwn(window.GB_AUDIO_INDEX,key))return key;
  const bare=key.replace(/[!?]+$/,'');
  return window.GB_AUDIO_INDEX&&Object.hasOwn(window.GB_AUDIO_INDEX,bare)?bare:'';
}
function loadGbAudioShard(shard){
  if(!gbAudioShardPromises.has(shard)){
    gbAudioShardPromises.set(shard,new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='./audio-gb/audio-'+String(shard).padStart(2,'0')+'.js?v=20270101-248';
      script.onload=resolve;
      script.onerror=()=>{gbAudioShardPromises.delete(shard);reject(new Error('gb audio load failed'));};
      document.head.appendChild(script);
    }));
  }
  return gbAudioShardPromises.get(shard);
}
window.gbAudioKey=gbAudioKey;
// 例句音频：1227句英文（en-GB-SoniaNeural）+1227句中文译文预生成，分32+32包懒加载。
// 例句不能靠系统语音（鸿蒙等无英文声音包时静默失败），有道接口对整句也返回500，故必须预生成。
const sentAudioShardPromises=new Map();
function sentenceAudioShard(text){const key=String(text||'').trim().toLowerCase();let h=5381;for(let i=0;i<key.length;i++)h=((h*33)^key.charCodeAt(i))>>>0;h^=h>>>13;h=Math.imul(h,0x5bd1e995)>>>0;h^=h>>>15;return (h>>>0)%32;}
function loadSentenceAudioShard(text,lang){
  const shard=sentenceAudioShard(text),name=(lang==='zh-CN'?'sentzh-':'sent-')+String(shard).padStart(2,'0');
  if(!sentAudioShardPromises.has(name)){
    sentAudioShardPromises.set(name,new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='./audio-gb/'+name+'.js?v=20270101-248';
      script.onload=resolve;
      script.onerror=()=>{sentAudioShardPromises.delete(name);reject(new Error('sentence audio load failed'));};
      document.head.appendChild(script);
    }));
  }
  return sentAudioShardPromises.get(name);
}
// 返回该句的base64音频；不在预生成集合里返回null（调用方走系统语音兜底）
window.sentenceAudio=async(text,lang)=>{
  const key=String(text||'').trim();if(!key)return null;
  const store=lang==='zh-CN'?'__sentZhAudio':'__sentAudio';
  if(window[store]?.[key])return window[store][key];
  await loadSentenceAudioShard(key,lang);
  return window[store]?.[key]||null;
};
window.preloadSentenceAudio=(text,lang)=>{loadSentenceAudioShard(String(text||'').trim(),lang).catch(()=>{});};
function isSentenceLike(text){const t=String(text||'').trim();return /[.!?。！？]$/.test(t)&&t.split(/\s+/).length>=3||t.length>40;}
// 空闲时预加载页面上可见词的音频包，点读时可直接播放（手机点按权限不丢失）
function preloadVisibleGbAudio(){
  try{
    const shards=new Set();
    document.querySelectorAll('#todayWordsPanel [data-speak]').forEach(el=>{
      const key=gbAudioKey(el.dataset.speak||'');
      if(key)shards.add(window.GB_AUDIO_INDEX[key]);
    });
    [...shards].slice(0,6).reduce((chain,shard)=>chain.then(()=>loadGbAudioShard(shard).catch(()=>{})),Promise.resolve());
  }catch{}
}
if('requestIdleCallback' in window)requestIdleCallback(()=>setTimeout(preloadVisibleGbAudio,1500),{timeout:6000});
else setTimeout(preloadVisibleGbAudio,4000);
function speakWord(word,rate=1){
  const text=String(word||'').trim();if(!text)return;
  activePronunciationAudio?.pause?.();
  const gbKey=gbAudioKey(text);
  if(gbKey){
    const cached=window.__gbAudio?.[gbKey];
    if(cached){playPronunciationAudio('data:audio/mpeg;base64,'+cached,text,()=>speakWordFallback(text,rate),rate);return;}
    loadGbAudioShard(window.GB_AUDIO_INDEX[gbKey]).then(()=>{
      const data=window.__gbAudio?.[gbKey];
      if(data)playPronunciationAudio('data:audio/mpeg;base64,'+data,text,()=>speakWordFallback(text,rate),rate);
      else speakWordFallback(text,rate);
    }).catch(()=>speakWordFallback(text,rate));
    return;
  }
  if(isSentenceLike(text)){
    window.sentenceAudio(text,'en-GB').then(data=>{
      if(data)playPronunciationAudio('data:audio/mpeg;base64,'+data,text,()=>speakWordFallback(text,rate),rate);
      else speakWordFallback(text,rate);
    }).catch(()=>speakWordFallback(text,rate));
    return;
  }
  speakWordFallback(text,rate);
}
function speakWordFallback(text,rate=1){
  // 整句不走有道接口（对整句返回500）；系统语音也读不出时明确提示，不静默无声。
  if(isSentenceLike(text)){
    let started=false;
    const fail=()=>{if(!started)showActionToast('这句暂时读不出来：手机没有可用的英文语音，请检查媒体音量后重试。');};
    try{
      const synth=window.speechSynthesis;if(!synth)throw new Error('no tts');
      synth.cancel();synth.resume?.();
      const utterance=new SpeechSynthesisUtterance(text),voice=preferredEnglishVoice();
      utterance.lang=voice?.lang||'en-GB';utterance.voice=voice;utterance.rate=.82*(rate||1);
      utterance.onstart=()=>{started=true;};utterance.onerror=fail;synth.speak(utterance);
      setTimeout(fail,1200);
    }catch{fail();}
    return;
  }
  // 手机优先直接播放，避免“先请求、后播放”失去用户点击权限而没有声音。
  if(isMobileBrowser()){
    const direct=mobileDirectPronunciationUrl(text);
    if(direct&&playPronunciationAudio(direct,text,()=>{try{window.speechSynthesis?.cancel?.();const utterance=new SpeechSynthesisUtterance(text),voice=preferredEnglishVoice();utterance.lang=voice?.lang||'en-GB';utterance.voice=voice;utterance.rate=.82*(rate||1);window.speechSynthesis?.speak?.(utterance);}catch{}},rate))return;
  }
  const audioPromise=fetchPronunciationAudio(text);let started=false;
  const fallback=()=>audioPromise.then(url=>{if(!started)playPronunciationAudio(url,text,null,rate);});
  if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){fallback();return;}
  try{
    window.speechSynthesis.cancel();window.speechSynthesis.resume?.();
    const utterance=new SpeechSynthesisUtterance(text),voice=preferredEnglishVoice();utterance.lang=voice?.lang||'en-GB';utterance.voice=voice;utterance.rate=.82*(rate||1);utterance.onstart=()=>{started=true;};utterance.onerror=fallback;window.speechSynthesis.speak(utterance);
    // 安卓部分浏览器不会触发 error；若约 0.9 秒仍未启动，改播词典真人发音。
    setTimeout(fallback,900);
  }catch{fallback();}
}
function storyReader(text){return String(text).split(/(?<=[.!?])\s+/).filter(Boolean).map(sentence=>`<span class="story-sentence"><button type="button" class="speak-word" data-speak="${escapeHtml(sentence)}" aria-label="朗读这句话">🔊</button>${escapeHtml(sentence)}</span>`).join(' ');}
function showActionToast(message,label,action){
  const toast=$('saveToast');if(!toast)return;$('saveToastText').textContent=message;
  const button=$('toastExport');button.hidden=!label;button.textContent=label||'';button.onclick=()=>{action?.();toast.classList.remove('shown');};
  toast.classList.add('shown');clearTimeout(showActionToast.timer);showActionToast.timer=setTimeout(()=>toast.classList.remove('shown'),10000);
}
function showSaveToast(message){showActionToast(message);}
function normalizeBackup(candidate){
  if(!candidate||typeof candidate!=='object'||Array.isArray(candidate)||!Array.isArray(candidate.records))throw new Error('备份缺少学习记录');
  const validDate=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value);
  const words=value=>Array.isArray(value)?[...new Set(value.filter(x=>typeof x==='string').map(norm).filter(Boolean))]:[];
  const records=candidate.records.map((record,index)=>{
    if(!record||typeof record!=='object'||!validDate(record.date))throw new Error(`第 ${index+1} 条学习记录日期无效`);
    return {...record,date:record.date,newWords:words(record.newWords),errors:words(record.errors),meaningErrors:words(record.meaningErrors),nextNewWords:words(record.nextNewWords),reviewedWords:words(record.reviewedWords),newItems:Array.isArray(record.newItems)?record.newItems:[],errorItems:Array.isArray(record.errorItems)?record.errorItems:[],nextNewItems:Array.isArray(record.nextNewItems)?record.nextNewItems:[],dictationItems:Array.isArray(record.dictationItems)?record.dictationItems:[],nextPlan:Array.isArray(record.nextPlan)?record.nextPlan:[]};
  });
  const customWords=Array.isArray(candidate.customWords)?candidate.customWords.filter(x=>x&&typeof x.word==='string').map(x=>({...x,word:norm(x.word)})).filter(x=>x.word):[];
  return {...candidate,backupVersion:2,records,tests:candidate.tests&&typeof candidate.tests==='object'&&!Array.isArray(candidate.tests)?candidate.tests:{},customWords,printedPlans:candidate.printedPlans&&typeof candidate.printedPlans==='object'&&!Array.isArray(candidate.printedPlans)?candidate.printedPlans:{},issuedPlans:candidate.issuedPlans&&typeof candidate.issuedPlans==='object'&&!Array.isArray(candidate.issuedPlans)?candidate.issuedPlans:{},starMeaningSchedule:candidate.starMeaningSchedule&&typeof candidate.starMeaningSchedule==='object'&&!Array.isArray(candidate.starMeaningSchedule)?candidate.starMeaningSchedule:{},wordState:{},historicalSeedVersion:candidate.historicalSeedVersion||'imported-backup-v1'};
}
function parseEntries(text){return text.split(/[\n,，]/).map(line=>line.trim()).filter(Boolean).map(line=>{const parts=line.split('|').map(x=>x.trim());return {word:norm(parts[0]),gloss:parts[1]||'',ipa:parts[2]||''}}).filter(x=>x.word)}
function parseLines(text){return parseEntries(text).map(x=>x.word)}
function entryWords(record){return [...new Set([...(record.reviewedWords||[]),...(record.newWords||[]),...(record.errors||[]),...(record.meaningErrors||[])])];}
function allMetas(){return [...(data.customWords||[]),...data.records.flatMap(r=>[...(r.newItems||[]),...(r.errorItems||[]),...(r.nextNewItems||[])])];}
function alreadyDictated(word,start,end){
  return data.records.some(r=>r.date>=start&&r.date<end&&
    (reviewedWordsFromRecord(r).includes(word)||(r.errors||[]).some(w=>norm(w)===word)));
}
function customPendingWords(targetDate){
  return (data.customWords||[]).filter(item=>{
    const word=norm(item?.word||''),start=item?.addedDate;
    return word&&start&&start<=targetDate&&!alreadyDictated(word,start,targetDate);
  }).sort((a,b)=>a.addedDate.localeCompare(b.addedDate));
}
function activeCustomWords(targetDate){
  const seen=new Set();
  return (data.parentAddedLedger||[]).filter(item=>{
    const word=norm(item?.word||''),date=item?.addedDate||'';
    if(!word||!date||date>targetDate||seen.has(word))return false;
    seen.add(word);return true;
  });
}
function syncParentAddedLedger(word,addedDate){
  const normalized=norm(word||'');
  if(!normalized||!/^\d{4}-\d{2}-\d{2}$/.test(addedDate||''))return;
  data.parentAddedLedger=Array.isArray(data.parentAddedLedger)?data.parentAddedLedger:[];
  const old=data.parentAddedLedger.find(item=>norm(item?.word||'')===normalized);
  if(old)old.addedDate=addedDate;else data.parentAddedLedger.push({word:normalized,addedDate});
}
function removeParentAddedLedger(word){
  const normalized=norm(word||'');
  data.parentAddedLedger=(data.parentAddedLedger||[]).filter(item=>norm(item?.word||'')!==normalized);
}
function baseTargetCount(targetDate){return 40+activeCustomWords(targetDate).length;}
function allErrorCounts(){
  const c={};data.records.forEach(r=>[...(r.errors||[]),...(r.meaningErrors||[])].forEach(w=>c[norm(w)]=(c[norm(w)]||0)+1));
  // 历史错题本给的是累计次数，因此取更大的可信次数，避免与已录入的日记录重复相加。
  Object.entries(historicalErrors()).forEach(([w,item])=>c[w]=Math.max(c[w]||0,+item.count||0));
  return c;
}
const CURVE=[1,3,7,14,30];
// ★意思词（2027-01-01 用户批准）：每天最多2个，印英文+音标+词性、中文留空孩子自己写意思，不默拼写。
// 星词与当天清单已有词重复时，只在原条目上加★标志，清单里只出现一次，绝不另加一个同样的词。
// 来源：听霸/读霸两册融合表里进默写纸的课程词；书页边写的词（长颈鹿/parent/wall/cook等）不进默写纸。
// 以后按周补星词：改这里，或在数据里写 data.starMeaningSchedule={'2027-01-09':['trip']} 覆盖/追加。
const STAR_MEANING_LIMIT=2;
const STAR_MEANING_SCHEDULE={
  '2027-01-02':[],
  '2027-01-03':['onion'],
  '2027-01-04':['pepper','broccoli'],
  '2027-01-05':['coffee'],
  '2027-01-06':['waiter','sauce'],
  '2027-01-07':['restaurant'],
  '2027-01-08':['correct']
};
function starMeaningSchedule(){
  const merged={};
  for(const src of [STAR_MEANING_SCHEDULE,(data.starMeaningSchedule&&typeof data.starMeaningSchedule==='object'&&!Array.isArray(data.starMeaningSchedule))?data.starMeaningSchedule:{}])
    for(const [date,words] of Object.entries(src))merged[date]=[...new Set((Array.isArray(words)?words:[]).map(norm).filter(Boolean))];
  return merged;
}
const meaningErrorsOf=record=>[...new Set((record?.meaningErrors||[]).map(norm).filter(Boolean))];
// 到期意思词：意思错过（或星标写对后按曲线到期），到期必须进清单带星；超过2个的顺延次日，不爆发。
function meaningDueWords(state,targetDate){
  return Object.entries(state||{}).filter(([,v])=>v?.meaningActive&&v.meaningDue&&v.meaningDue<=targetDate)
    .sort(([a,x],[b,y])=>x.meaningDue.localeCompare(y.meaningDue)||(y.meaningErrors||0)-(x.meaningErrors||0)||a.localeCompare(b,'en'))
    .map(([word])=>word);
}
// 计划星词候选：排期日已到、还没星标考过、且在当天清单里才标；不在清单不硬塞，排队等它进清单那天。
function scheduledStarCandidates(targetDate){
  const tested=new Set();
  for(const r of data.records||[])for(const item of r.dictationItems||[])
    if(item?.starMeaning)tested.add(norm(item.word||'')+'@'+r.date);
  const out=[];
  for(const [date,words] of Object.entries(starMeaningSchedule()).sort((a,b)=>a[0].localeCompare(b[0]))){
    if(date>targetDate)continue;
    for(const word of words){
      const done=[...tested].some(key=>{const [w,d]=key.split('@');return w===word&&d>=date&&d<targetDate;});
      if(!done&&!out.includes(word))out.push(word);
    }
  }
  return out;
}
// 给清单标星：先到期意思词、后排期星词，封顶2个；只在原条目加标志并去重，绝不新增重复条目。
function applyStarMeaning(targetDate,list,stateBefore){
  const seen=new Set(),items=[];
  for(const item of cloneItems(list)){
    const word=norm(item.word||'');if(!word||seen.has(word))continue;
    seen.add(word);const clean={...item,word};delete clean.starMeaning;items.push(clean);
  }
  const present=new Set(items.map(x=>x.word));
  const picks=[];
  for(const word of meaningDueWords(stateBefore||rebuildWordState(targetDate),targetDate))
    if(present.has(word)&&picks.length<STAR_MEANING_LIMIT&&!picks.includes(word))picks.push(word);
  for(const word of scheduledStarCandidates(targetDate))
    if(present.has(word)&&picks.length<STAR_MEANING_LIMIT&&!picks.includes(word))picks.push(word);
  for(const item of items)if(picks.includes(item.word)){
    item.starMeaning=true;
    if(!(item.tag||'').includes('★意思词'))item.tag=(item.tag?item.tag+'·':'')+'★意思词';
  }
  return items;
}

function rebuildWordState(before,onReview){
  const state=Object.create(null);
  [...data.records].sort((a,b)=>a.date.localeCompare(b.date)).forEach(r=>{
    const meaningErrors=new Set(meaningErrorsOf(r));
    const errors=new Set([...(r.errors||[]).map(norm),...meaningErrors]);
    const starred=new Set((r.dictationItems||[]).filter(x=>x?.starMeaning).map(x=>norm(x.word||'')).filter(Boolean));
    if(before&&r.date>=before)return;
    const words=[...new Set([...reviewedWordsFromRecord(r),...errors])];
    words.forEach(w=>{
      const old=state[w]||{stage:0,errors:0,lastReviewed:'',meaningActive:false,meaningDue:'',meaningErrors:0};
      if(typeof onReview==='function'&&old.nextDue)onReview(w,old.nextDue,r.date,errors.has(w));
      if(errors.has(w)){
        // 答错降两级不归零：保留已形成的记忆，次日重练后快速爬回原间隔。
        const stage=Math.max(0,(old.stage||0)-2);
        state[w]={stage,errors:old.errors+1,lastReviewed:r.date,nextDue:plus(r.date,1),graduated:false,
          meaningActive:!!old.meaningActive||meaningErrors.has(w),
          meaningDue:meaningErrors.has(w)?plus(r.date,1):(old.meaningDue||''),
          meaningErrors:(old.meaningErrors||0)+(meaningErrors.has(w)?1:0)};}
      else {
        // 提前答对保留批改成绩，不改变间隔。
        if(old.nextDue && r.date<old.nextDue && !(starred.has(w)&&old.meaningActive&&old.meaningDue&&old.meaningDue<=r.date))return;
        if((old.stage||0)>=CURVE.length){
          // 已在30天间隔答对：毕业，移出常规复习，90天后抽查一次。
          state[w]={stage:CURVE.length,errors:old.errors,lastReviewed:r.date,nextDue:plus(r.date,90),graduated:true,
            meaningActive:!!old.meaningActive||starred.has(w),meaningDue:starred.has(w)?plus(r.date,90):(old.meaningDue||''),meaningErrors:old.meaningErrors||0};return;}
        const stage=Math.min((old.stage||0)+1,CURVE.length),nextDue=plus(r.date,CURVE[stage-1]);
        state[w]={stage,errors:old.errors,lastReviewed:r.date,nextDue,
          meaningActive:!!old.meaningActive||starred.has(w),
          meaningDue:starred.has(w)?nextDue:(old.meaningDue||''),meaningErrors:old.meaningErrors||0};}
    });
  });
  if(!before)data.wordState=state;return state;
}
// 家长已确认的历史批改结果。首次打开新版网页时写入一次。
// 11 月 10 日的记曾被旧版页面缓存错误覆盖，因本版会在每台设备上
// 仅同步一次“家长最终确认”的数据，不影响之后手动录入的日期。
const CORRECTION_SYNC_VERSION='2026-11-15-real-sheet-v6';
const SEEDED_ERROR_RECORDS=[
  {date:'2026-11-09',errors:['holiday','postcard','singer','forest','cheese','collect','exercise','trousers','mountain']},
  {date:'2026-11-10',errors:['collect','dress','phone','whose','chorus','postcard','mountain','forest','delicious','leaves','exercise']},
  {date:'2026-11-13',errors:['leaves','forest','delicious','collect','towel','have a shower']}
];
// 已确认的纸质默写表：批改页必须严格以它为准，不能再重新随机出题。
const HISTORICAL_DICTATION_ITEMS={
  '2026-11-10':[
    'ground','tidy','trousers','collect','triangle','leaf','seek','holiday','in front of','volcano',
    'dress','enjoy','phone','singer','whose','painting','chorus','postcard','between','photo album',
    'mountain','socks','lake','sun cream','stretch','forest','delicious','boots','cheese','leaves',
    'exercise','jellyfish','muscle','touch','heart','grass','pineapple','bounce','trunks','important'
  ].map(word=>({word,tag:'11月10日实际默写'})),
  '2026-11-13':[
    'wake up','rhino','climb','postcard','whose','clean','walk','phrase','practise','quiet','sausage','between','trousers','muscle','collect','socks','prepare','forest','their','get up','get dressed','share','cheese','model','pretty','exercise','leaves','giraffe','touch','cousin','towel','stretch','have a shower','delicious','bounce','chorus','close','phone','important','favourite'
  ].map(word=>({word,tag:'11月13日实际默写'})),
  '2026-11-14':[
    'leaves','forest','delicious','collect','towel','have a shower','practise','model','chorus','exercise','pretty','whose','phone','postcard','dress','mountain','holiday','singer','cheese','trousers','heart','jellyfish','trunks','volcano','enjoy','bounce','important','triangle','painting','pineapple','boots','socks','between','stretch','in front of','toothbrush','toothpaste','have breakfast','seven o\'clock','What time'
  ].map(word=>({word,tag:'11月14日实际默写'}))
};
const cloneItems=items=>(items||[]).map(x=>typeof x==='string'?{word:x}:{...x});
function scheduledNewItemsForDictation(date){
  if(!dayPreference(date).dictate)return [];
  const items=[],seen=new Set(),push=(entry,tag)=>{
    const word=norm(typeof entry==='string'?entry:entry?.word||'');
    if(word&&!seen.has(word)){seen.add(word);items.push(typeof entry==='string'?{word,tag}:{...entry,word,tag:entry.tag||tag});}
  };
  allMasterPlans().filter(plan=>plan.date===date||(plan.date<date&&dayPreference(plan.date).learn&&!dayPreference(plan.date).dictate))
    .forEach(plan=>(plan.words||[]).slice(0,5).forEach(word=>{
      if(plan.date===date||!alreadyDictated(norm(word.word||word),plan.date,date))
        push(word,plan.date===date?'今日新词·必默':'已学未默新词·必默');
    }));
  if(items.length>DAILY_DICTATION_LIMIT){
    const current=new Set((masterPlanFor(date)?.words||[]).map(x=>norm(x.word||x)));
    items.sort((a,b)=>Number(current.has(b.word))-Number(current.has(a.word)));
  }
  return items;
}
function baseDictationItems(date,items){
  if(!dayPreference(date).dictate)return [];
  const base=[],seen=new Set();
  const push=item=>{
    const word=norm(item?.word||item);
    if(!word||seen.has(word))return;
    seen.add(word);base.push(typeof item==='string'?{word}:{...item,word});
  };
  // 新词（含此前已背但当天才安排默写的词）一定在最前；其余顺序完全沿用同一份冻结清单。
  scheduledNewItemsForDictation(date).forEach(push);
  for(const r of data.records){
    if(r.date>=date)continue;
    for(const w of r.deferredCourseWords||[]){
      if(!alreadyDictated(w,r.date,date))push({word:w,tag:'已学未默新词·必默'});
    }
  }
  customPendingWords(date).forEach(item=>push({word:item.word,gloss:item.gloss,ipa:item.ipa,tag:'家长新增·必默'}));
  cloneItems(items).forEach(push);
  return base;
}
const PLAN_CACHE_CLEAN_VERSION='2026-11-21-prune-ungraded-oversize-plans-v1';
function cleanOversizeUnreviewedPlans(){
  if(data.planCacheCleanVersion===PLAN_CACHE_CLEAN_VERSION)return;
  const completed=new Set((data.records||[]).filter(record=>!record.seed).map(record=>record.date));
  data.printedPlans=data.printedPlans&&typeof data.printedPlans==='object'?data.printedPlans:{};
  Object.keys(data.printedPlans).forEach(date=>{
    if(!completed.has(date)&&!data.issuedPlans?.[date]?.items?.length)data.printedPlans[date]=baseDictationItems(date,data.printedPlans[date]);
  });
  data.planCacheCleanVersion=PLAN_CACHE_CLEAN_VERSION;
  localStorage.setItem(KEY,JSON.stringify(data));
}
function mergeDailyNewWords(date, items){
  return baseDictationItems(date,items);
}
function dictationItemsFor(date){
  if(reviewMode&&queryDate===date&&queryItems.length)return cloneItems(queryItems);
  return planForDate(date);
}
function seedKnownErrors(){
  data.records=Array.isArray(data.records)?data.records:[];
  data.printedPlans=data.printedPlans&&typeof data.printedPlans==='object'&&!Array.isArray(data.printedPlans)?data.printedPlans:{};
  // 历史记录只迁移一次；清空或导入备份后不重新塞入旧学习记录。
  const HISTORICAL_SEED_VERSION='2026-11-15-sheet-v7';
  if(data.historicalSeedVersion===HISTORICAL_SEED_VERSION)return;
  // 早期测试曾把 11 月 4/5 日的示例计划保存手机浏览器。
  // 它们不是孩子真实学习记录；若本机尚没有 11 月 9 或 10 日的确认记录，
  // 自移除这批旧示例，再写入家长已确认过的真实数据。
  let changed=false;
  // 旧版把家长确认的 11 月 13 日错词误写到 11 月 14 日；只移除该条自动种子，保留之后家长实际批改的 14 日记录。
  const wrongNov14=data.records.find(record=>record.date==='2026-11-14'&&record.seed===true);
  if(wrongNov14){data.records=data.records.filter(record=>record!==wrongNov14);delete data.printedPlans['2026-11-14'];changed=true;}
  const hasVerifiedRecord=data.records.some(r=>r.date==='2026-11-09'||r.date==='2026-11-10');
  if(!hasVerifiedRecord&&data.records.length){
    data.records=[];
    data.wordState={};
    data.tests={};
    changed=true;
  }
  SEEDED_ERROR_RECORDS.forEach(seed=>{
    const plan=masterPlanFor(seed.date);
    const next=masterPlanFor(plus(seed.date,1));
    const actualItems=HISTORICAL_DICTATION_ITEMS[seed.date]?cloneItems(HISTORICAL_DICTATION_ITEMS[seed.date]):null;
    // 复习日也可能有家长实际出的默写单；有纸质清单时必须保留，不能因当天没有固定新词而跳过。
    if(!plan?.words?.length&&!actualItems?.length)return;
    if(actualItems&&(!data.printedPlans[seed.date]||data.correctionSyncVersion!==CORRECTION_SYNC_VERSION)){
      data.printedPlans[seed.date]=cloneItems(actualItems);changed=true;
    }
    const newWords=(plan?.words||[]).map(x=>norm(x.word));
    const errors=seed.errors.map(norm);
    const old=data.records.find(r=>r.date===seed.date);
    if(!old){
      data.records.push({date:seed.date,newWords,errors,nextNewWords:(next?.words||[]).map(x=>norm(x.word)),newItems:plan?.words||[],errorItems:errors.map(word=>({word})),nextNewItems:next?.words||[],dictationItems:actualItems||undefined,reviewedWords:actualItems?actualItems.map(x=>norm(x.word)):[...new Set([...newWords,...errors])],khan:'',masterFocus:plan?.focus||'',seed:true});
      changed=true;
      return;
    }
    // 已存在的 11 月 10 日记录也必须改正为本次家长给出的 11 个错词。
    if((seed.date==='2026-11-10'||seed.date==='2026-11-13')&&data.correctionSyncVersion!==CORRECTION_SYNC_VERSION){
      Object.assign(old,{newWords,errors,nextNewWords:(next?.words||[]).map(x=>norm(x.word)),newItems:plan?.words||[],errorItems:errors.map(word=>({word})),nextNewItems:next?.words||[],dictationItems:actualItems,reviewedWords:actualItems.map(x=>norm(x.word)),masterFocus:plan?.focus||old.masterFocus||'',syncedCorrection:CORRECTION_SYNC_VERSION});
      changed=true;
    }
  });
  // 11 月 14 日已默写但未批改：只保留原题清单，绝不预先写入错误。
  if(!data.records.some(record=>record.date==='2026-11-14')){
    data.printedPlans['2026-11-14']=cloneItems(HISTORICAL_DICTATION_ITEMS['2026-11-14']);changed=true;
  }
  data.historicalSeedVersion=HISTORICAL_SEED_VERSION;
  if(!changed){save();return;}
  data.records.sort((a,b)=>a.date.localeCompare(b.date));
  rebuildWordState();
  data.records.filter(r=>r.seed||r.date==='2026-11-10').forEach(record=>record.nextPlan=buildPlan(plus(record.date,1)).list);
  data.correctionSyncVersion=CORRECTION_SYNC_VERSION;
  save();
}
function dueWords(targetDate){
  let groups={d1:[],d3:[],d7:[],d14:[],d30:[]};
  const intervals={d1:1,d3:3,d7:7,d14:14,d30:30};
  data.records.forEach(r=>{const words=entryWords(r);Object.entries(intervals).forEach(([k,days])=>{if(plus(r.date,days)===targetDate)groups[k].push(...words)})});
  Object.keys(groups).forEach(k=>groups[k]=[...new Set(groups[k])]);return groups
}
function ruleOf(w){
  const word=norm(w);if((data.ruleExceptions||[]).map(norm).includes(word))return ['irregular']; const ids=PATTERNS.filter(p=>p.match(word)).map(p=>p.id);
  // 未预置的新词也尽量按可见词块类；这是“提示”，不能替代家核对音标。
  if(/(?:ar|or|er|ir|ur)/.test(word)) ids.push('r_controlled');
  if(/(?:ai|ay|ee|ea|oa|ow|oo|ou|oi|oy|ue|ui|ew)/.test(word)) ids.push('vowel_teams');
  if(/[aeiou][^aeiou\s]e$/.test(word)) ids.push('magic_e');
  if(/^(?:bl|br|cl|cr|dr|fl|fr|gl|gr|pl|pr|sc|sk|sl|sm|sn|sp|st|sw|tr|tw)/.test(word)) ids.push('blends');
  if(/(?:ch|sh|th|wh|ph|tch)/.test(word)) ids.push('blends');
  if(/(?:ing|ed|es|s)$/.test(word)) ids.push('endings');
  if(word.includes(' ')||/(?:sun|base|photo|tele|post|some)/.test(word)) ids.push('phrases');
  if(word.split(/[ -]/).length>1||word.length>=8) ids.push('multisyllable');
  return [...new Set(ids)];
}
function scheduledWords(targetDate){
  const fixed=masterPlanFor(targetDate);
  if(fixed?.words?.length)return fixed.words.slice(0,5).map(x=>norm(x.word));
  // 周末默认只做总复习；周一至周五若家长尚未建立总表，才沿用手动录入的下一批新词。
  const day=new Date(targetDate+'T12:00:00').getDay();
  if(day===0||day===6)return [];
  const latest=data.records.at(-1);
  return (latest?.nextNewWords||[]).slice(0,5).map(norm);
}
function stableShuffle(items,seedText){
  let seed=[...seedText].reduce((n,c)=>((n*31)+c.charCodeAt(0))>>>0,17);
  const next=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  const copy=[...items]; for(let i=copy.length-1;i>0;i--){const j=Math.floor(next()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];} return copy;
}
const DAILY_DICTATION_LIMIT=60;
function courseProgress(day){
  const plans=allMasterPlans().filter(p=>p.words?.length);
  const last=plans.at(-1)?.date;
  const done=data.records.some(r=>r.date===day);
  const remaining=plans.filter(p=>p.date>day||(!done&&p.date===day));
  const count=remaining.reduce((n,p)=>n+p.words.length,0);
  return {count,last,consolidating:!count};
}
function reviewTotals(day){
  const state=rebuildWordState(day);
  const record=data.records.find(r=>r.date===day);
  const planned=new Set(record?[...reviewedWordsFromRecord(record),...(record.errors||[]).map(norm)]:pasteWords(planForDate(day)));
  const fixed=new Set(baseDictationItems(day,[]).slice(0,DAILY_DICTATION_LIMIT).map(x=>norm(x.word)));
  const due=Object.keys(state).filter(w=>state[w].nextDue<=day&&!(planned.has(w)&&fixed.has(w)));
  const fresh=due.filter(w=>state[w].nextDue===day);
  const waiting=due.filter(w=>!planned.has(w)).sort((a,b)=>state[a].nextDue.localeCompare(state[b].nextDue));
  return {state,planned,done:!!record,total:due.length,fresh:fresh.length,onTime:fresh.filter(w=>planned.has(w)).length,
    arranged:due.length-waiting.length,waiting,longest:waiting.length?daysBetween(state[waiting[0]].nextDue,day):0,
    late:waiting.filter(w=>daysBetween(state[w].nextDue,day)>=7)};
}
function protectionNotice(day,stats){
  const {state,waiting,planned,done,longest,late}=stats;
  const age=w=>daysBetween(state[w].nextDue,day);
  const urgent=waiting.filter(w=>age(w)>=5);
  const missed=late.filter(w=>age(w)>7).length;
  const assigned=[...planned].filter(w=>state[w]&&age(w)>=7).length;
  const off=!dayPreference(day).dictate&&!done;
  const parents=customPendingWords(day).filter(x=>planned.has(norm(x.word))).length;
  let level=Math.min(7,longest),message=[],tips=[];
  if(late.length){
    message.push('待排词中，'+(late.length>missed?(late.length-missed)+' 个已等 7 天'+(missed?'，':''):'')+(missed?missed+' 个已超过 7 天':'')+'。');
  }else if(urgent.length){
    message.push(urgent.length+' 个待排词已等至少 5 天，最长 '+longest+' 天。');
  }
  if(assigned&&!done){
    level=7;
    message.push('另有 '+assigned+' 个已等满 7 天的词排在今天，批改后请保存。');
  }
  let gap=1;
  while(gap<=7&&!dayPreference(plus(day,gap)).dictate)gap++;
  const atRisk=waiting.filter(w=>age(w)<7&&age(w)+gap>7);
  if(atRisk.length){
    level=7;
    message.push('按休息安排，另有 '+atRisk.length+' 个词会在下次默写前超过 7 天。');
    tips.push('如时间允许，在“未来 7 天安排”中提前恢复默写。');
  }
  if(done&&gap===1&&waiting.length){
    const next=plus(day,1);
    const tomorrow=new Set(pasteWords(planForDate(next)));
    const risk=waiting.filter(w=>age(w)>=6&&!tomorrow.has(w));
    if(risk.length){
      level=7;
      message.push('明日清单仍排不下 '+risk.length+' 个届时已等满 7 天的词。');
    }
  }
  if(level>=5){
    if(off)tips.push('今天未安排默写，如有时间可勾选今天的“默写”。');
    if(!done&&parents&&urgent.length)tips.push('今天有 '+parents+' 个家长加词，未发单时可将部分改到以后。');
    else if(!done&&!off&&urgent.length&&planned.size>=60)tips.push('今天已满 60 个，不必加量。');
    if(urgent.length||atRisk.length)tips.push('暂缓额外加词，课程照常。');
  }
  const titles={5:'注意等待时间',6:'明天到 7 天',7:'需要关注'};
  return {level,urgent,text:level<5?'7 天保护正常 · 待排词最长已等 '+longest+' 天。':
    titles[level]+' · '+[...message,...tips].join('')};
}
// 只读估算已知任务。按近期错误率预留次日错词名额，不写入批改或打印清单。
function weekRisk(day,stats){
  const recent=data.records.filter(r=>!r.seed&&r.date<=day).slice(-7);
  const rate=Math.min(1,recent.reduce((t,r)=>t+(r.errors||[]).length,0)/Math.max(1,recent.reduce((t,r)=>t+reviewedWordsFromRecord(r).length,0)));
  const queue=Object.keys(stats.state).filter(w=>!stats.planned.has(w)).map(w=>stats.state[w]).sort((a,b)=>a.nextDue.localeCompare(b.nextDue));
  const seen=new Set(stats.planned);
  let worst=stats.longest,when='',restore='',wrong=stats.done?(recent.at(-1)?.errors||[]).length:Math.round(stats.planned.size*rate);
  if(!stats.done&&!dayPreference(day).dictate)restore=day;
  for(let i=1;i<=7;i++){
    const d=plus(day,i);
    if(!dayPreference(d).dictate){restore ||= d;}
    else{
      const fixed=baseDictationItems(d,[]).filter(x=>!seen.has(norm(x.word)));
      fixed.forEach(x=>seen.add(norm(x.word)));
      const due=queue.filter(x=>x.nextDue<=d);
      const cap=reviewCapacity(fixed.length,due.filter(x=>x.nextDue<d).length,wrong+due.filter(x=>!x.stage).length,d);
      let slots=Math.max(0,cap-wrong),used=0;
      for(const x of [...due.filter(x=>!x.stage),...due.filter(x=>x.stage)]){
        if(!slots--)break;
        queue.splice(queue.indexOf(x),1);used++;
      }
      wrong=Math.round(Math.min(60,wrong+used+fixed.length)*rate);
    }
    if(queue.length){
      const wait=daysBetween(queue[0].nextDue,d)+1;
      if(wait>worst){worst=wait;when=d;}
    }
  }
  const tip=restore&&(!when||restore<=when)?'建议优先恢复 '+restore.slice(5)+' 的默写。':'建议暂缓额外加词，保持正常默写。';
  return {worst,text:'本周休息 '+restWeek(day).length+'/3 天 · '+(worst>10?'积压较多':worst>7?'注意积压':'按目前安排')+'，未来一周已知待排词预计最长等 '+worst+' 天。'+(worst>7?tip:'')+'（按近期错率估算，未计后续新增复习）'};
}
function renderCourseProgress(){
  const box=document.getElementById('courseProgress');
  if(!box)return;
  const day=realToday(),p=courseProgress(day);
  const history=[];
  rebuildWordState(plus(day,1),(word,planned,actual,wrong)=>{
    const lag=daysBetween(planned,actual);
    history.push(word+' ｜ 应复习 '+planned+' ｜ 实际 '+actual+' ｜ '+(lag===0?'按期':lag>0?'晚 '+lag+' 天':'早 '+(-lag)+' 天')+(wrong?' · 写错':''));
  });
  const stats=reviewTotals(day);
  const notice=protectionNotice(day,stats);
  const banner=document.getElementById('reviewProtection');
  if(banner&&banner!==box){
    banner.textContent=notice.text;
    banner.dataset.level=String(notice.level);
  }
  const forecast=document.getElementById('weekForecast');
  if(forecast&&forecast!==box){
    const risk=weekRisk(day,stats);
    forecast.textContent=risk.text;
    forecast.style.color=risk.worst>10?'#992320':risk.worst>7?'#885100':'#145c50';
  }
  const counts=document.getElementById('reviewCounts');
  if(counts&&counts!==box){
    const values=[
      [stats.fresh,'另有 '+(stats.total-stats.fresh)+' 个往日到期'],
      [stats.arranged,'其中今日到期 '+stats.onTime+' 个'],
      [stats.waiting.length,stats.waiting.length?'最长已等 '+stats.longest+' 天':'暂无待排词']
    ];
    values.forEach(([count,hint],i)=>{
      counts.children[i].querySelector('strong').textContent=count+' 个';
      counts.children[i].querySelector('small').textContent=hint;
    });
  }
  const panel=document.getElementById('delayReport');
  if(panel&&panel!==box){
    const waiting=notice.urgent,state=stats.state;
    document.getElementById('delayTitle').textContent='复习检查（等5天以上 '+waiting.length+' 个）';
    panel.textContent=(waiting.length?waiting.map(w=>w+' ｜ 到期 '+state[w].nextDue+' ｜ 已等 '+daysBetween(state[w].nextDue,day)+' 天').join('\n'):'没有等待满 5 天的词。')+
      '\n\n已批改的复习记录（含课程重遇和家长加词）\n'+(history.reverse().join('\n')||'暂无复习记录');
  }
  const recent=data.records.filter(r=>r.date<=day).sort((a,b)=>a.date.localeCompare(b.date)).slice(-7);
  const attempts=recent.reduce((n,r)=>n+reviewedWordsFromRecord(r).length,0);
  const rate=attempts?recent.reduce((n,r)=>n+(r.errors||[]).length,0)/attempts:null;
  const ready=recent.length===7&&rate!=null&&rate<=0.20&&!stats.waiting.length&&recent.some(r=>r.date===day);
  const tip=p.consolidating?(ready?'近期错词不超过两成，可考虑续课':'继续巩固，暂不必上传新课'):'预计 '+plus(p.last,1)+' 起集中巩固';
  box.textContent=(p.consolidating?'集中巩固期':'新词学习期')+' ｜ 剩余新词 '+p.count+' 个 ｜ '+tip;
}

function reviewCapacity(n,overdue,wrong,day){
  const goal=day&&courseProgress(day).consolidating?60:overdue>60?60:overdue>30?55:overdue>15?50:45;
  return Math.max(0,Math.min(DAILY_DICTATION_LIMIT-n,Math.max(goal-n,wrong)));
}
function courseFollowups(date,state,plans=allMasterPlans()){
  const priority=new Set(),yesterday=plus(date,-1);
  for(const p of plans){
    if(p.date>=date)continue;
    for(const item of p.words){
      const w=norm(item.word||item),v=state[w];
      if(!v||v.nextDue>date)continue;
      if(p.date===yesterday||(v.stage===1&&v.lastReviewed===p.date))priority.add(w);
    }
  }
  // 休息日顺延的课程词，按首次实际默写后的到期日安排。
  for(const record of data.records){
    if(record.date>=date)continue;
    for(const item of record.dictationItems||[]){
      if(!item?.tag?.includes('已学未默'))continue;
      const w=norm(item.word),v=state[w];
      if(v?.lastReviewed===record.date&&v.nextDue<=date)priority.add(w);
    }
  }
  return priority;
}
function buildPlan(targetDate){
  if(!dayPreference(targetDate).dictate)return {list:[],due:{}};
  const state=rebuildWordState(targetDate),fixed=baseDictationItems(targetDate,[]).slice(0,DAILY_DICTATION_LIMIT);
  const used=new Set(fixed.map(x=>norm(x.word))),review=[];
  const meaningDue=meaningDueWords(state,targetDate);
  const forcedMeaning=meaningDue.slice(0,STAR_MEANING_LIMIT);
  const deferredMeaning=new Set(meaningDue.slice(STAR_MEANING_LIMIT));
  const due=Object.entries(state).filter(([w,v])=>!used.has(w)&&v.nextDue<=targetDate&&!deferredMeaning.has(w))
    .sort(([a,x],[b,y])=>x.nextDue.localeCompare(y.nextDue)||y.errors-x.errors||a.localeCompare(b,'en'));
  const forcedReview=forcedMeaning.filter(w=>!used.has(w));
  const limit=Math.min(DAILY_DICTATION_LIMIT-fixed.length,Math.max(forcedReview.length,
    reviewCapacity(fixed.length,due.filter(([,v])=>v.nextDue<targetDate).length,due.filter(([,v])=>v.stage===0).length,targetDate)));
  function take(test,count,tag){
    for(const [word,v] of due){
      if(review.length>=limit||count<=0)break;
      if(used.has(word)||!test(v,word))continue;
      used.add(word);review.push({word,tag:tag||category(v)});count--;
    }
  }
  function category(v){
    if(!v.stage)return '错词复习';
    if(v.stage>=3)return '已掌握抽查';
    return v.nextDue<targetDate?'积压补习':'近期复习';
  }
  // 到期意思词必须进清单带星（已在固定新词里的只加标志，不重复加条目）。
  for(const word of forcedReview){if(review.length>=limit)break;used.add(word);review.push({word,tag:'★意思词复习'});}
  take(v=>v.stage===0,limit,'错词复习');
  take(v=>daysBetween(v.nextDue,targetDate)>=5,limit);
  const yesterdayWords=new Set((masterPlanFor(plus(targetDate,-1))?.words||[]).map(x=>norm(x.word||x)));
  take((v,w)=>yesterdayWords.has(w),limit,'课程首次复习');
  take(v=>daysBetween(v.nextDue,targetDate)>=4,limit);
  const priority=courseFollowups(targetDate,state);
  take((v,w)=>priority.has(w),limit,'课程首次复习');
  take(v=>v.stage>=3&&v.nextDue===targetDate,6,'已掌握抽查');
  take(v=>v.stage===2&&v.nextDue===targetDate,10);
  const score=v=>Date.parse(v.nextDue)-(v.stage<=2?86400000:0);
  due.sort((a,b)=>score(a[1])-score(b[1]));
  take(()=>true,limit);
  return {list:applyStarMeaning(targetDate,[...fixed,...stableShuffle(review,targetDate)],state),due:{}};
}
function weakness(){
  const counts={}, recent={};
  const lastSeven=data.records.slice(-7);
  data.records.forEach(r=>(r.errors||[]).forEach(w=>ruleOf(w).forEach(id=>counts[id]=(counts[id]||0)+1)));
  lastSeven.forEach(r=>(r.errors||[]).forEach(w=>ruleOf(w).forEach(id=>recent[id]=(recent[id]||0)+1)));
  return PATTERNS.map(p=>({...p,count:counts[p.id]||0,recent:recent[p.id]||0,priority:(recent[p.id]||0)*3+(counts[p.id]||0)})).filter(p=>p.count).sort((a,b)=>b.priority-a.priority)
}
const GRAPHEME_SOUNDS={ph:'/f/',sh:'/ʃ/',ch:'/tʃ/',th:'/θ/ 或 /ð/',ck:'/k/',ng:'/ŋ/',ee:'/iː/',ea:'/iː/（常见）',oa:'/əʊ/',ai:'/eɪ/',ay:'/eɪ/',igh:'/aɪ/',oo:'/uː/ 或 /ʊ/',ow:'/aʊ/ 或 /əʊ/',ou:'/aʊ/ 或 /əʊ/',oi:'/ɔɪ/',oy:'/ɔɪ/',ar:'/ɑː/',or:'/ɔː/',er:'/ɜː/',ir:'/ɜː/',ur:'/ɜː/'};
function letterErrorAnalysis(){
  const charCounts={},segmentCounts={},examples={},wholeCounts={};let spaceCount=0,total=0;
  data.records.forEach(record=>Object.entries(record.letterErrors||{}).forEach(([rawWord,rawIndices])=>{
    const word=norm(rawWord),chars=[...word],indices=[...new Set((Array.isArray(rawIndices)?rawIndices:[]).map(Number).filter(Number.isInteger))];
    if(indices.includes(-1)){wholeCounts[word]=(wholeCounts[word]||0)+1;total++;return;}
    const selected=indices.filter(index=>index>=0&&index<chars.length).sort((x,y)=>x-y);if(!selected.length)return;total++;
    selected.forEach(index=>{if(/\s/.test(chars[index]))spaceCount++;else charCounts[chars[index].toLowerCase()]=(charCounts[chars[index].toLowerCase()]||0)+1;});
    let run=[];const flush=()=>{if(!run.length)return;const part=run.map(index=>chars[index]).join('').toLowerCase();if(part){segmentCounts[part]=(segmentCounts[part]||0)+1;(examples[part]??=[]).push(word);}run=[];};
    selected.forEach((index,pos)=>{if(/\s/.test(chars[index])){flush();return;}if(run.length&&index!==run.at(-1)+1)flush();run.push(index);if(pos===selected.length-1)flush();});flush();
  }));
  return {total,spaceCount,topSegments:Object.entries(segmentCounts).sort((a,b)=>b[1]-a[1]||b[0].length-a[0].length).slice(0,6).map(([part,count])=>({part,count,example:(examples[part]||[])[0],sound:GRAPHEME_SOUNDS[part]||''})),topLetters:Object.entries(charCounts).sort((a,b)=>b[1]-a[1]).slice(0,6),topWhole:Object.entries(wholeCounts).sort((a,b)=>b[1]-a[1]).slice(0,4)};
}
function renderLetterErrorAnalysis(){
  const report=letterErrorAnalysis();if(!report.total)return '';
  const metas=allMetas(),segments=report.topSegments.map(item=>{const ipa=itemFor(item.example,metas).ipa||'',sound=item.sound?'常见读音 '+item.sound:(ipa?'所在单词音标 '+ipa:'请结合单词音标朗读');return '<li><b>'+escapeHtml(item.part)+'</b>：'+item.count+' 次，例词 '+escapeHtml(item.example)+'；'+escapeHtml(sound)+'</li>';}).join('');
  const letters=report.topLetters.length?report.topLetters.map(([letter,count])=>escapeHtml(letter)+'（'+count+'次）').join('、'):'暂无',spaces=report.spaceCount?'短语空格标记 '+report.spaceCount+' 次。':'',wholes=report.topWhole.length?'整词不会：'+report.topWhole.map(([word,count])=>escapeHtml(word)+'（'+count+'次）').join('、')+'。':'';
  return '<section class="letter-analysis"><h3>按您点选位置的错误分析</h3><p>已记录 '+report.total+' 次具体位置。只统计您实际点出的字母或空格，不会自行猜测错误原因。</p>'+(segments?'<p><b>常错字母/组合与音标提示：</b></p><ul>'+segments+'</ul>':'')+'<p><b>常错单个字母：</b>'+letters+'。'+spaces+wholes+'</p><p class="help">英文“字母”和“发音”不总是一一对应；没有明确常见读音时，系统会给出该词完整音标，可点喇叭核对发音。</p></section>';
}

function renderDailyParentFocus(ws){
  if(!ws.length)return '';
  const top=ws.filter(item=>item.recent>0).slice(0,3);
  const selected=top.length?top:ws.slice(0,3);
  const letter=letterErrorAnalysis();
  const rows=selected.map((item,index)=>`<li><b>${index+1}. ${escapeHtml(item.name)}</b><span>近 7 次记录 ${item.recent} 次</span><small>${escapeHtml(item.why)}</small></li>`).join('');
  const segments=letter.topSegments.slice(0,3).map(item=>`${item.part}（${item.count}次，${item.example}）`).join('、');
  return `<section class="daily-parent-focus"><h3>今天家长先抓这 3 项</h3><p>按保存的批改记录排序；只用于批改和复习提示，不会改动课程顺序或记忆曲线。</p><ol>${rows}</ol>${segments?`<p class="focus-segments"><b>批改时特别留意：</b>${escapeHtml(segments)}。</p>`:''}<p class="help">全对就不点；只点实际写错的字母、字母组合或短语空格，下一次分析会自动更新。</p></section>`;
}
function khanRecommendation(ws,focus=''){const t=data.tests||{}; const has=t.combo!==''&&t.combo!==undefined; const ruleFail=(has&&+t.combo<8)||(+t.decode<8&&t.decode!==undefined&&t.decode!=='')||(+t.magic<3&&t.magic!==undefined&&t.magic!=='')||(+t.syllable<4&&t.syllable!==undefined&&t.syllable!=='');
  const focusIds=planRuleIds(focus); const focusRule=PATTERNS.find(p=>focusIds.includes(p.id));
  const top=ws.find(w=>focusIds.includes(w.id)&&w.recent>0)||ws[0]||focusRule;
  const syncNote=focusRule?`今天总表的重点还包“${focusRule.name}”，完成本课后请在当天新词里圈出这个组合。`:'';
  if(ruleFail){return {title:'先补规则，不进入 Practice',course:top?.khan||'Final -e & Long Vowel Teams',card:'Basic 或 Main',text:`规则检验未达标，说明“会写见过的词”不等于掌握规律。先完成对应 Basic（基础支持）或 Main（课），然后做陌生词读写，不要刷 Practice。${syncNote}`}}
  if(top?.id==='ph')return {title:'先做 ph 纸笔规则',course:'纸笔规则卡',card:'不需要可汗里搜索 ph 专题',text:'您截图的可汗课程没有明确的 ph 专题。先用 phone / photo / phrase 做“看 ph—读 /f/—遮住书写”；可汗当天改 Nonsense Words 或已安排的主课即可'};
  if(top&&top.count>=3)return {title:'课后做一轮练习',course:top.khan,card:'Main → Practice 1',text:`${top.name}错较集中。先 Main（主课），能口头说出规律并完成陌生词读写后，再做 Practice 1（第一轮练习）。${syncNote}`};
  if(focusRule)return {title:'跟当天新词同步学规则',course:focusRule.khan,card:'Main',text:`今天先围绕${focusRule.name}做一张 Main（主课）卡，再从新词中找同一组合。${syncNote}`};
  return {title:'规则课短学 + 纸笔主练',course:'1-Syllable & 2-Syllable Words',card:'Main',text:'当前没有明显规则性薄项，建议每天只做1张主课卡，其时间用于纸笔错词间隔复习。'};
}
const hasRequiredNewWords=(date,items)=>{
  const required=(masterPlanFor(date)?.words||[]).map(x=>norm(x.word));
  if(!required.length)return true;
  const set=new Set((items||[]).map(x=>norm(typeof x==='string'?x:x.word)));
  return required.every(word=>set.has(word));
};

// 已发单（打印/复制/导出时首次冻结）不可变：之后保存前一天批改、改课程、加词、
// 失效重算都不能覆盖或删除它，批改严格按已发单的序号词序，与纸面逐项对应。
// printedPlans 只是预览冻结，可被失效重算；issuedPlans 才是纸面依据。
function issuedPlanFor(date){
  const issued=data.issuedPlans?.[date];
  const items=Array.isArray(issued)?issued:issued?.items;
  return items?.length?cloneItems(items):null;
}
function freezeIssuedPlan(date,list,source){
  if(!date||!list?.length)return issuedPlanFor(date);
  data.issuedPlans=data.issuedPlans&&typeof data.issuedPlans==='object'&&!Array.isArray(data.issuedPlans)?data.issuedPlans:{};
  const existing=issuedPlanFor(date);
  if(existing)return existing;
  data.issuedPlans[date]={items:cloneItems(list),issuedAt:new Date().toISOString(),source:source||'print'};
  data.printedPlans=data.printedPlans&&typeof data.printedPlans==='object'?data.printedPlans:{};
  data.printedPlans[date]=cloneItems(list);
  return cloneItems(list);
}
// 2026-12-28 纸面三页（家长照片确认）：240 只恢复了第1页前20词并冻结，
// 第2、3页（21-60）仍是重算顺序。按纸面全60词恢复并覆盖那份错误已发单；
// 已保存批改记录时不改历史。恢复后冻结，之后不再重算。
const PAPER_20261228=['report','puddles','splashing','blowing','kicking','donkey','longest','panda','bounce','brilliant','kangaroo','joey','brother','island','grandmother','delicious','tuesday','gas','nine','look after','picture','reading','zebra','towel','losing','present','wake up','thinner','trunks','crayon','prettiest','running','grandma','bone','circle','vacuum','write an email','symbol','share','superhero','read a comic','drink','take a photo','centre','naughtiest','eye','curlier','hero','machines','race','moving','curly','climbing','seven o\'clock','glass','model','play basketball','pouch','thursday','hurry up'];
function recoverPaper20261228(date,candidate){
  if(date!=='2026-12-28'||!candidate?.length)return null;
  if(data.records.some(r=>r.date===date&&!r.seed))return null;
  const words=candidate.map(x=>norm(typeof x==='string'?x:x.word||''));
  if(words.slice(0,5).join('|')!==PAPER_20261228.slice(0,5).join('|'))return null;
  if(words.join('|')===PAPER_20261228.join('|'))return freezeIssuedPlan(date,candidate,'paper-20261228');
  const byWord=new Map(candidate.map(x=>[norm(typeof x==='string'?x:x.word||''),x]));
  const paper=PAPER_20261228.map(word=>byWord.has(word)?cloneItems([byWord.get(word)])[0]:{word,tag:'默写纸'});
  const paperSet=new Set(PAPER_20261228);
  const rest=candidate.filter(x=>!paperSet.has(norm(typeof x==='string'?x:x.word||'')));
  const recovered=[...paper,...cloneItems(rest)].slice(0,Math.max(candidate.length,paper.length));
  data.issuedPlans=data.issuedPlans&&typeof data.issuedPlans==='object'&&!Array.isArray(data.issuedPlans)?data.issuedPlans:{};
  data.issuedPlans[date]={items:cloneItems(recovered),issuedAt:new Date().toISOString(),source:'paper-recovery-20261228'};
  data.printedPlans=data.printedPlans&&typeof data.printedPlans==='object'?data.printedPlans:{};
  data.printedPlans[date]=cloneItems(recovered);
  return cloneItems(recovered);
}
function storedPlanFor(date){
  const r=data.records.find(x=>x.date===date);
  if(r?.dictationItems?.length)return cloneItems(r.dictationItems);
  if(HISTORICAL_DICTATION_ITEMS[date])return cloneItems(HISTORICAL_DICTATION_ITEMS[date]);
  if(r)return cloneItems(data.printedPlans?.[date]?.length?data.printedPlans[date]:reviewedWordsFromRecord(r));
  return null;
}
function currentPlan(){
  const target=reviewMode&&queryDate?queryDate:(selectedDate||realToday());
  if(reviewMode&&queryItems.length)return {target,list:cloneItems(queryItems)};
  if(!dayPreference(target).dictate&&!issuedPlanFor(target))return {target,list:[]};
  const actual=dictationItemsFor(target);
  if(actual.length)return {target,list:actual};
  const frozen=storedPlanFor(target);
  return {target,list:frozen||buildPlan(target).list};
}
// 按日期安排：不默写的日子不要求批改，下一次勾选默写的日期才生成清单。
function nextPlan(){
  const {target:currentDate}=currentPlan(),currentDone=data.records.some(record=>record.date===currentDate&&!record.seed);
  let target=plus(currentDate,1),guard=0;
  while(!dayPreference(target).dictate&&guard++<365)target=plus(target,1);
  if(dayPreference(currentDate).dictate&&!currentDone)return {target,list:[],awaitingCorrection:true};
  return {target,list:planForDate(target),awaitingCorrection:false};
}
function invalidateUncorrectedPlansFrom(fromDate){
  // 课程或家长新增词变动时，当天及之后仍未批改的清单必须立即重算。
  // 已保存的批改记录不动，避免改写已完成的默写历史。
  const completed=new Set(data.records.filter(r=>!r.seed).map(r=>r.date));
  Object.keys(data.printedPlans||{}).forEach(date=>{
    // 已发单（已打印到纸面）绝不失效重算，否则批改会与纸面错位。
    if(date>=fromDate&&!completed.has(date)&&!issuedPlanFor(date))delete data.printedPlans[date];
  });
}
function invalidateUncorrectedFuturePlans(fromDate){
  // 补批改只影响下一天及其后的尚未批改预览。
  invalidateUncorrectedPlansFrom(plus(fromDate,1));
}
function planForDate(date){
  const issued=issuedPlanFor(date);
  if(issued){
    const recoveredIssued=recoverPaper20261228(date,issued);
    return recoveredIssued||issued;
  }
  const recovered=recoverPaper20261228(date,data.printedPlans?.[date]?.length?data.printedPlans[date]:data.records.find(r=>plus(r.date,1)===date)?.nextPlan);
  if(recovered)return recovered;
  const actual=storedPlanFor(date);
  if(actual)return actual;
  if(!dayPreference(date).dictate)return [];
  const fresh=buildPlan(date).list;
  const meaningMissing=list=>meaningDueWords(rebuildWordState(date),date).slice(0,STAR_MEANING_LIMIT)
    .some(w=>!(list||[]).some(x=>norm(x.word||x)===w));
  if(data.printedPlans?.[date]?.length&&!meaningMissing(data.printedPlans[date]))
    return applyStarMeaning(date,data.printedPlans[date]);
  const recoveredFresh=recoverPaper20261228(date,fresh);
  if(recoveredFresh)return recoveredFresh;
  const previous=data.records.find(r=>plus(r.date,1)===date)?.nextPlan;
  for(const saved of [data.printedPlans?.[date],previous]){
    if(!saved?.length||saved.length!==fresh.length)continue;
    const byWord=new Map(fresh.map(item=>[norm(item.word),item]));
    const ordered=cloneItems(saved).map(item=>byWord.get(norm(item.word||'')));
    if(ordered.every(Boolean)&&new Set(ordered).size===fresh.length)return applyStarMeaning(date,ordered);
    // 已发出的清单只在仍满足必默、错词优先和间隔检查时保留。
    if(planHealth(date,saved).ok&&!meaningMissing(saved))return applyStarMeaning(date,saved);
  }
  return fresh;
}
function verifyIntervals(date,state){
  // 按词独立回放批改，直接用日期差核对有效轮次和到期日。
  const history=new Map(),days=[1,1,3,7,14,30];
  for(const r of data.records){
    if(r.date>=date)continue;
    const wrong=new Set([...(r.errors||[]).map(norm),...meaningErrorsOf(r)]);
    for(const w of new Set([...reviewedWordsFromRecord(r),...wrong])){
      if(!history.has(w))history.set(w,[]);
      history.get(w).push([Date.parse(r.date),wrong.has(w)]);
    }
  }
  if(history.size!==Object.keys(state).length)return false;
  for(const [word,events] of history){
    let due=-Infinity,round=0;
    for(const [time,error] of events.sort((a,b)=>a[0]-b[0])){
      if(error){round=Math.max(0,round-2);due=time+86400000;}
      else if(time>=due){
        if(round>=5){due=time+90*86400000;}
        else{round=Math.min(5,round+1);due=time+days[round]*86400000;}
      }
      else continue;
    }
    if(state[word]?.stage!==round||Date.parse(state[word].nextDue)!==due)return false;
  }
  return true;
}
function planHealth(date,list){
  const words=list.map(x=>norm(typeof x==='string'?x:x.word)),present=new Set(words);
  const duplicates=words.filter((w,i)=>words.indexOf(w)!==i);
  if(!dayPreference(date).dictate&&!list.length)return {ok:true,missing:[],duplicates,note:"不默写"};
  if(issuedPlanFor(date))return {ok:!duplicates.length,missing:[],duplicates,note:'已发单以纸面为准，保留原单'};
  if(storedPlanFor(date))return {ok:!duplicates.length,missing:[],duplicates,note:'历史批改，保留原单'};
  const source=sourceMasterPlans(),scheduled=allMasterPlans(source);
  const key=x=>norm(x.word||x);
  const expected=source.flatMap(p=>(p.words||[]).map(key));
  const actual=scheduled.flatMap(p=>p.words.map(key));
  if(expected.length!==actual.length||expected.some((w,i)=>w!==actual[i])||scheduled.some(p=>p.words.length>5))
    return {ok:false,missing:[],duplicates,early:[],note:'课程排期有漏词或顺序异常，请核对课程。'};
  const absent=(scheduled.find(p=>p.date===date)?.words||[]).map(key).filter(w=>!present.has(w));
  if(absent.length)return {ok:false,missing:absent,duplicates,early:[],note:'缺少当天新词 '+absent.join('、')+'，请重新生成。'};
  const mandatory=baseDictationItems(date,[]);
  const required=new Set(mandatory.slice(0,DAILY_DICTATION_LIMIT).map(x=>norm(x.word)));
  const extra=Math.max(0,mandatory.length-DAILY_DICTATION_LIMIT);
  const missing=[...required].filter(w=>!present.has(w));
  const state=rebuildWordState(date);
  if(!verifyIntervals(date,state))return {ok:false,missing,duplicates,early:[],note:'复习轮次或到期日与批改记录不符，请暂停使用这份清单。'};
  const parents=new Set(customPendingWords(date).map(x=>norm(x.word)));
  const deferredParents=[...parents].filter(w=>!present.has(w));
  if(deferredParents.some(w=>!mandatory.some(x=>norm(x.word)===w)||required.has(w))||words.length>60)
    return {ok:false,missing:deferredParents,duplicates,early:[],note:'家长新增词遗漏或清单超过 60 个，请重新生成。'};
  const early=words.filter(w=>!required.has(w)&&(!state[w]||state[w].nextDue>date));
  const deferredMeaning=new Set(meaningDueWords(state,date).slice(STAR_MEANING_LIMIT));
  const due=Object.keys(state).filter(w=>state[w].nextDue<=date&&!required.has(w)&&!deferredMeaning.has(w));
  const pending=due.filter(w=>!present.has(w)),overdue=due.filter(w=>state[w].nextDue<date);
  const wrong=pending.filter(w=>state[w].stage===0);
  const displaced=wrong.length>0&&words.some(w=>!required.has(w)&&state[w]?.stage>0);
  const followups=courseFollowups(date,state,scheduled);
  const deferred=[...followups].filter(w=>!present.has(w));
  const recent=new Set((masterPlanFor(plus(date,-1))?.words||[]).map(key));
  const yesterdayMissing=deferred.filter(w=>recent.has(w));
  const bumped=deferred.length>0&&words.some(w=>!required.has(w)&&state[w]?.stage>0&&
    (!followups.has(w)||(yesterdayMissing.length&&!recent.has(w))));
  const original=data.records.find(r=>plus(r.date,1)===date)?.nextPlan;
  const issued=bumped&&[original,data.printedPlans?.[date]].some(plan=>Array.isArray(plan)&&plan.length===words.length&&plan.every((x,i)=>norm(x.word||x)===words[i]));
  const missed=bumped&&!issued&&buildPlan(date).list.some(x=>!present.has(norm(x.word||x)));
  const waiting=pending.filter(w=>daysBetween(state[w].nextDue,date)>=7);
  const starCount=list.filter(x=>x?.starMeaning).length;
  const ok=starCount<=STAR_MEANING_LIMIT&&!duplicates.length&&!missing.length&&!early.length&&
    words.length===required.size+Math.min(reviewCapacity(required.size,overdue.length,due.filter(w=>state[w].stage===0).length,date),due.length)&&
    !displaced&&!missed;
  const covered=overdue.filter(w=>present.has(w)).length;
  const note=ok?'检查通过 · 无重复、无提前复习。逾期 '+overdue.length+' 个，本次安排 '+covered+' 个。到期未排 '+pending.length+' 个，继续顺延。'+(extra?'另有 '+extra+' 个必默词顺延。':'')+(wrong.length?'其中错词 '+wrong.length+' 个优先顺延。':'')
    :'清单异常，请暂勿使用。缺少 '+missing.length+' 个，重复 '+duplicates.length+' 个，提前或未知 '+early.length+' 个。';
  return {ok,missing,duplicates,early,pending,wrong,waiting,displaced,deferred,missed,
    note:(displaced?'普通复习挤占了到期错词，请重新生成。':missed?'漏排到期课程词，请重新生成。':note)+
      (deferred.length?(issued?'保留原单，':'')+'待补课程复习 '+deferred.length+' 个。'+
        (yesterdayMissing.length?'其中昨天的词有 '+yesterdayMissing.join('、')+'。':''):followups.size?'到期课程复习已排齐。':'')+
      (waiting.length?'未排词中已等满 7 天的有 '+waiting.length+' 个。':'')+
      (deferredParents.length?'家长新增词中有 '+deferredParents.length+' 个待排。':'')};
}
function autoChecks(ws){
  const pick=ws.slice(0,2); if(!pick.length)return ['本周先录入少一次错词；系统会按错误规律动出检验题。','不录入错误时，请周末从已掌握词随机抽10个，避免只记住近期词。'];
  const q=[];pick.forEach(w=>{
    if(w.id==='magic_e')q.push('Magic e：对比 cap/cape、kit/kite、hop/hope、cub/cube。孩子圈出末尾 e，说e 通常不发音、让前一个元音读字母音”，再各写1个词；4组至少3组正确。');
    if(w.id==='vowel_teams')q.push('元音组合：看 ee/ea、ai/ay、oa/owoo、ou、oi/oy 六组，孩子说出“最常见音 + 一个例词”，再读写其中2个没背过的规律词；6组至少5组正确。提醒：oo、ou、ow 等会有不止种常见读音，要连例词一起学。');
    if(w.id==='r_controlled')q.push('r 控元音：读写 car、short、shirt、fur 词，圈出 ar/or/ir/ur，并说“r 改前一个元音”。4项至少3项正确。');
    if(w.id==='blends')q.push('辅音连与组合：读 sk、str、tr、tch；让子圈出每个词中的组合，再写 shirt、skirt、stretch 各1次。');
    if(w.id==='ph')q.push('ph 规则：读 phone、photo、phrase；圈出 ph 并说“ph 在这里 /f/”，然后遮住拼写三个词。');
    if(w.id==='multisyllable')q.push('多音：听写 prepare、holiday、difficult，给新词 picnic；每个词先拍音节、画竖线后书写。4个中至少3个完整确。');
    if(w.id==='phrases')q.push('语/复合词：不看答案写 in front of、pick up、bus stop、postcard；要求短空格和复合词词块都正确。4个全对。');
    if(w.id==='endings')q.push('词尾：由 boot、short、paint 写 boots、shorts、painting，并让孩子圈出词尾。3个全对。');
    if(w.id==='irregular')q.push('视觉词形：给 muscle、clothes、sausage 看3秒后遮住写；当天、次日第3天、第7天连续都对才降级。');
  }); return q;
}
let ipaLookupRunning=false;
const ipaRetryCounts=new Map();
let ipaRetryTimer=0;
const IPA_MAX_RETRIES=5;
const IPA_LOOKUP_BATCH_SIZE=15;
function looksLikeFullIpa(value){
  const text=String(value||'').trim();
  // /pr/、/f/ 这类只有辅音的片段是拼读块，不是单词音标；完整 IPA 至少要有一个元音音素。
  return /^\/[^/]+\/$/.test(text)&&/[iɪeɛæɑɒɔʊuʌəɜɐɚɨɯɤøœ]/.test(text)&&!/→|；|常见|按词块|先划分|听音后写/.test(text);
}
function looksLikeFullIpaForWord(word,value){
  if(!looksLikeFullIpa(value))return false;
  const letters=norm(String(word||'')).replace(/[^a-z]/g,'');
  const sounds=String(value||'').replace(/[\/ˈˌ.ːˑ\s]/g,'');
  // 课程旧数据中 /ɔː/、/ɪŋ/ 这类只是某个拼读块，不能显示成 naughty、winning 的整词音标。
  // 5 个字母以上的词至少须有 3 个可见音素；短词仍允许 /ʌp/、/weɪk/ 这类完整 IPA。
  return letters.length<5||sounds.length>=3;
}
function cachedFullIpa(word){const cached=normalizeIpa(String(data.fullIpaCache?.[norm(word)]||'').trim());return looksLikeFullIpaForWord(word,cached)?cached:'';}
function localIpa(word){const key=norm(word),bare=key.replace(/[!?]+$/,'');return window.COURSE_IPA?.[key]||window.COURSE_IPA?.[bare]||WORD_INFO[key]?.[1]||WORD_INFO[bare]?.[1]||MANUAL_IPA_VARIANTS[key]?.uk||'';}
const MANUAL_IPA_VARIANTS={
  clown:{us:'/klaʊn/',uk:'/klaʊn/'},'film star':{us:'/fɪlm stɑː/',uk:'/fɪlm stɑː(r)/'},'pop star':{us:'/pɒp stɑː/',uk:'/pɒp stɑː(r)/'},
  treasure:{us:'/ˈtreʒər/',uk:'/ˈtreʒə(r)/'},pirate:{us:'/ˈpaɪrət/',uk:'/ˈpaɪrət/'},dentist:{us:'/ˈdentɪst/',uk:'/ˈdentɪst/'},
  doctor:{us:'/ˈdɑːktər/',uk:'/ˈdɒktə(r)/'},nurse:{us:'/nɜːs/',uk:'/nɜːs/'},farmer:{us:'/ˈfɑːrmər/',uk:'/ˈfɑːmə(r)/'},costume:{us:'/ˈkɑːstuːm/',uk:'/ˈkɒstjuːm/'},
  tractor:{us:'/ˈtræktər/',uk:'/ˈtræktə(r)/'},naughty:{us:'/ˈnɑːti/',uk:'/ˈnɔːti/'},
  winning:{us:'/ˈwɪnɪŋ/',uk:'/ˈwɪnɪŋ/'},ground:{us:'/ɡraʊnd/',uk:'/ɡraʊnd/'},
  playing:{us:'/ˈpleɪɪŋ/',uk:'/ˈpleɪɪŋ/'},'wake up':{us:'/weɪk ʌp/',uk:'/weɪk ʌp/'},
  doing:{us:'/ˈduːɪŋ/',uk:'/ˈduːɪŋ/'},wednesday:{us:'/ˈwenzdeɪ/',uk:'/ˈwenzdeɪ/'}
};
function ipaVariantsFor(word,fallback=''){
  const local=localIpa(word);
  if(local)return {us:'',uk:'',single:local,local:true};
  const key=norm(word),saved=data.ipaVariants?.[key]||{},manual=MANUAL_IPA_VARIANTS[key]||{};
  const clean=value=>normalizeIpa(value||'');
  const us=[saved.us,manual.us].map(clean).find(value=>looksLikeFullIpaForWord(word,value))||'';
  const uk=[saved.uk,manual.uk].map(clean).find(value=>looksLikeFullIpaForWord(word,value))||'';
  const single=[saved.single,cachedFullIpa(word),fallback].map(clean).find(value=>looksLikeFullIpaForWord(word,value))||'';
  return {us,uk,single};
}
function ipaStatusHtml(word,ipa){
  const variants=ipaVariantsFor(word,ipa);
  if(variants.us&&variants.uk)return '美 '+highlightIpa(variants.us)+' ｜ 英 '+highlightIpa(variants.uk);
  // 线上词典常只给一种地区版本；已有完整音标就直接展示，不能误写成另一版本“缺失”。
  if(variants.us)return '音标（美） '+highlightIpa(variants.us);
  if(variants.uk)return '音标（英） '+highlightIpa(variants.uk);
  if(variants.single)return (variants.local?'音标 ':'音标（词典单一版本） ')+highlightIpa(variants.single);
  return (ipaRetryCounts.get(norm(word))||0)>=IPA_MAX_RETRIES?'完整音标暂未查到（刷新可重试）':'完整音标正在补齐…';
}
function syllableHint(word){
  const source=norm(word);if(!source)return '';
  if(source.includes(' '))return source.split(' ').map(syllableHint).filter(Boolean).join(' · ');
  const groups=source.match(/[bcdfghjklmnpqrstvwxyz]*[aeiouy]+(?:[bcdfghjklmnpqrstvwxyz](?=[aeiouy]))?/gi)||[source];
  return groups.length>1?groups.join(' · '):source;
}
function compactDictionaryInfo(word,text){
  const plain=dictionaryPlainText(text).replace(/\s+/g,' ').trim();
  const ipa=(plain.match(/\/[a-zəɪʊɛæɑɒɔʌɜɚɡŋθðʃʒˈˌ.\-\s]+\//i)||[])[0]||'';
  const positions=[...new Set((plain.match(/\b(?:n|v|adj|adv|prep|pron|conj|det|aux|modal|abbr|num|art|int)\.?\b/gi)||[]).map(x=>x.replace(/\.$/,'').toLowerCase()))].slice(0,4).join('、');
  const gloss=(plain.match(/(?:n|v|adj|adv|prep|pron|conj|det|aux|modal|abbr|num|art|int)\.?\s*[^；;\n]{2,90}/i)||[])[0]||plain.slice(0,100);
  return {ipa:looksLikeFullIpa(ipa)?normalizeIpa(ipa):'',pos:positions,gloss:gloss.replace(/\s+/g,' ').trim(),syllables:syllableHint(word),checkedAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
}

// 分音对齐：kidData 的分音代码源自美式 ARPAbet，不能直接当英式音标显示。
// 这里把分音代码逐个对齐到本地英式整词音标（COURSE_IPA），每块显示的音标都是
// 整词音标的切片，拼起来与整词完全一致（如 saturday 的 ur 显示 /ə/ 而不是 /ɜː/，
// costume 的 u 显示 /juː/，kangaroo 的 ar 显示 /ər/）。
const IPA_MULTI=['ə(r)','ɜː(r)','ɑː(r)','ɔː(r)','tʃ','dʒ','aɪ','aʊ','ɔɪ','əʊ','eɪ','iː','ɑː','ɔː','uː','ɜː','(ə)','(r)'];
function tokenizeIpa(ipa){
  const s=String(ipa||'').replace(/\//g,'').replace(/[ˈˌ]/g,''),out=[];let i=0;
  while(i<s.length){
    if(s[i]===' '){out.push(' ');i++;continue;}
    const m=IPA_MULTI.find(t=>s.startsWith(t,i));
    if(m){out.push(m);i+=m.length;}else{out.push(s[i]);i++;}
  }
  return out;
}
const ARP_CANDIDATES={
  iy:[['iː'],['i'],['ɪ','ə']],ih:[['ɪ'],['ɪ','ə']],eh:[['e'],['e','ə']],ae:[['æ'],['ɑː']],ah:[['ʌ']],
  ao:[['ɔː'],['ɒ'],['ɔː(r)']],ow:[['əʊ']],aw:[['aʊ']],ay:[['aɪ']],oy:[['ɔɪ']],
  uw:[['uː'],['j','uː']],uh:[['ʊ'],['ʊ','ə']],ax:[['ə'],['ɪ'],['(ə)']],ey:[['eɪ']],
  aa:[['ɒ'],['ɑː'],['æ'],['ɑː(r)']],
  er:[['ə(r)'],['ɜː'],['ə'],['(ə)'],['ə','r'],['(ə)','r'],['ɜː(r)'],['ʌ','r']],
  jh:[['dʒ']],ch:[['tʃ']],sh:[['ʃ']],zh:[['ʒ']],th:[['θ']],dh:[['ð']],ng:[['ŋ']],y:[['j']],g:[['ɡ']],
  r:[['r'],['(r)']]
};
const IPA_VOWELS=new Set(['iː','i','ɪ','e','æ','ɑː','ɑː(r)','ɒ','ɔː','ɔː(r)','ʊ','uː','ʌ','ɜː','ɜː(r)','ə','ə(r)','(ə)','eɪ','aɪ','ɔɪ','aʊ','əʊ']);
function arpSubCost(code,tok){
  const cands=ARP_CANDIDATES[code]||[[code]];
  for(const c of cands)if(c.length===1&&c[0]===tok)return 0;
  const base=cands[0][0];
  if(IPA_VOWELS.has(base)&&IPA_VOWELS.has(tok))return 1;
  if(!IPA_VOWELS.has(base)&&!IPA_VOWELS.has(tok))return 2;
  return 4;
}
// codes: ARPAbet 代码数组（'/' 表示空格）；ipa: 整词英式音标。
// 返回与 codes 等长的切片数组，拼起来等于整词音标（去重音符号）。
function alignArpToIpa(codes,ipa){
  const tokens=tokenizeIpa(ipa),n=codes.length,m=tokens.length,INF=1e9;
  if(!n||!m)return null;
  const dp=Array.from({length:n+1},()=>Array(m+1).fill(INF));
  const bk=Array.from({length:n+1},()=>Array(m+1).fill(null));
  dp[0][0]=0;
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    if(dp[i][j]>=INF)continue;
    const relax=(ni,nj,cost,op)=>{if(dp[i][j]+cost<dp[ni][nj]){dp[ni][nj]=dp[i][j]+cost;bk[ni][nj]={pi:i,pj:j,ni,nj,op};}};
    if(i<n&&codes[i]==='/'){if(j<m&&tokens[j]===' ')relax(i+1,j+1,0,'space');else relax(i+1,j,3,'del');continue;}
    if(i<n){
      relax(i+1,j,codes[i]==='r'?0.5:3,'del');
      if(j<m){
        relax(i+1,j+1,arpSubCost(codes[i],tokens[j]),'sub');
        if(j+1<m){
          let c=2.5;
          for(const cand of (ARP_CANDIDATES[codes[i]]||[]))if(cand.length===2&&cand[0]===tokens[j]&&cand[1]===tokens[j+1])c=0;
          relax(i+1,j+2,c,'sub2');
        }
        // aa/ao/eh/ih/uh + r 合成一个长元音；ax + l/n/m 是成音节辅音，音标归后一个
        if(i+1<n&&codes[i+1]==='r')relax(i+2,j+1,arpSubCost(codes[i],tokens[j])+0.2,'pair');
        if(i+1<n&&codes[i]==='ax'&&['l','n','m'].includes(codes[i+1])&&tokens[j]===codes[i+1])relax(i+2,j+1,0.3,'syllabic');
      }
    }
    if(j<m&&i<n)relax(i,j+1,3,'ins');
  }
  if(dp[n][m]>=INF)return null;
  const slices=codes.map(()=>[]);let i=n,j=m;const ops=[];
  while(i>0||j>0){const b=bk[i][j];if(!b)break;ops.push(b);i=b.pi;j=b.pj;}
  ops.reverse();
  for(const b of ops){
    if(b.op==='ins'){const u=Math.min(b.pi,n-1);if(u>=0)slices[u].push(tokens[b.pj]);}
    else if(b.op==='space')slices[b.pi].push(' ');
    else if(b.op==='del'){}
    else if(b.op==='syllabic')slices[b.pi+1].push(tokens[b.pj]);
    else for(let k=b.pj;k<b.nj;k++)slices[b.pi].push(tokens[k]);
  }
  return slices.map(s=>s.join(''));
}
// 每个字母词块对应的英式音标切片（与 kidData.chunks 等长）；无整词音标时返回 null
function chunkIpaSlices(word){
  const key=norm(word),chunks=window.kidData?.chunks?.[key],ipa=localIpa(key);
  if(!chunks||!ipa)return null;
  const codes=[],owner=[];
  chunks.forEach(([letters,sound],ci)=>{
    (letters==='/'?['/']:String(sound).trim().split(/\s+/).filter(Boolean)).forEach(c=>{codes.push(c);owner.push(ci);});
  });
  const aligned=alignArpToIpa(codes,ipa);
  if(!aligned)return null;
  const per=chunks.map(()=>[]);
  aligned.forEach((slice,i)=>per[owner[i]].push(slice));
  return per.map(parts=>parts.join(''));
}
// 每个分音代码对应的英式音标切片（与 kidData.phones 等长）
function phoneIpaSlices(word){
  const key=norm(word),phones=window.kidData?.phones?.[key],ipa=localIpa(key);
  if(!phones||!ipa)return null;
  return alignArpToIpa(phones,ipa);
}
// 英式音标切片 -> 分音音频代码（kidSounds 的键），点词块听到的音与显示一致
const IPA_TO_SOUND={'iː':'iy','i':'iy','ɪ':'ih','e':'eh','æ':'ae','ɑː':'aa','ɑː(r)':'aa','ɒ':'aa','ɔː':'ao','ɔː(r)':'ao','ʊ':'uh','uː':'uw','ʌ':'ah','ɜː':'er','ɜː(r)':'er','ə':'ax','ə(r)':'ax','(ə)':'ax','eɪ':'ey','aɪ':'ay','ɔɪ':'oy','aʊ':'aw','əʊ':'ow','tʃ':'ch','dʒ':'jh','ʃ':'sh','ʒ':'zh','θ':'th','ð':'dh','ŋ':'ng','j':'y','ɡ':'g','(r)':'r'};
function ipaSliceAudioCodes(slice){
  return tokenizeIpa(slice).filter(t=>t!==' ').map(t=>IPA_TO_SOUND[t]||t).filter(Boolean);
}
window.chunkIpaSlices=chunkIpaSlices;
window.phoneIpaSlices=phoneIpaSlices;
window.ipaSliceAudioCodes=ipaSliceAudioCodes;
window.alignArpToIpa=alignArpToIpa;

// 离线兜底：用本地拼读块数据合成整词音标，任何已收录词都不再显示“正在补齐”。
function synthIpaFromChunks(word){
  // 整词音标以本地英式数据为准；分音代码只作对齐切片，不再合成美式整词音标。
  const local=localIpa(word);
  if(local)return local;
  const slices=chunkIpaSlices(word);
  if(!slices)return '';
  const ipa='/'+slices.join('').replace(/\s+/g,' ').trim()+'/';
  return looksLikeFullIpaForWord(word,ipa)?ipa:'';
}
function normalizePos(pos){
  const map={noun:'n.',verb:'v.',adjective:'adj.',adverb:'adv.',preposition:'prep.',pronoun:'pron.',conjunction:'conj.',determiner:'det.',phrase:'phr.',interjection:'int.',numeral:'num.',auxiliary:'aux.',modal:'modal'};
  return String(pos||'').toLowerCase().split(/[&、,，/]/).map(x=>{x=x.trim().replace(/\.$/,'');return map[x]||(x?x+'.':'')}).filter(Boolean).join('&');
}
function posCn(pos){const map={'n.':'名词','v.':'动词','adj.':'形容词','adv.':'副词','pron.':'代词','phr.':'短语','num.':'数词','prep.':'介词','conj.':'连词','det.':'限定词','int.':'感叹词','aux.':'助动词','modal':'情态动词'};return normalizePos(pos).split('&').map(x=>map[x]?x+map[x]:x).join('&');}
function cleanGloss(gloss){
  const g=String(gloss||'').trim();
  if(!g||g.startsWith('请按教材核对'))return '';
  // 清洗中文释义里混入的英文词性残留：phrase.打篮球、眼睛v.注视、喝酒n.饮料、/adj.第一的、必须 modal
  return g
    .replace(/(^|[\s；;，,、/（(])(?:phrase|noun|verb|adjective|adverb|preposition|pronoun|conjunction|determiner|interjection|numeral|auxiliary|modal|phr|adj|adv|prep|pron|conj|det|int|num|aux|n|v)\.\s*/gi,'$1')
    .replace(/([\u4e00-\u9fff])(?:phr|adj|adv|prep|pron|conj|det|int|num|aux|n|v)\.\s*/g,'$1')
    .replace(/\s*\bmodal\b\s*$/i,'')
    .replace(/^[\s/]+/,'').trim();
}
function itemFor(word, metas=[]){
  const own=metas.find(x=>norm(x.word)===norm(word))||{};
  const planned=masterWordInfo(word);
  const known=WORD_INFO[norm(word)]||[];
  const course=learnedVocabulary().find(x=>norm(x.word||'')===norm(word))||{};
  const dictionary=data.dictionaryDetails?.[norm(word)]||{};
  const ids=ruleOf(word);
  // 本地英式48音标是准绳；旧在线缓存（可能含 ɹ 等美式符号）不得覆盖教材/基础词数据。
  const candidates=[localIpa(word),own.ipa,planned.ipa,course.ipa];
  const ipa=normalizeIpa(candidates.find(candidate=>looksLikeFullIpaForWord(word,normalizeIpa(candidate)))||'');
  const chunk=window.kidData?.hints?.[norm(word)]||planned.chunk||planned.ipa||known[2]||ids.map(id=>PATTERNS.find(p=>p.id===id)?.name).join('、')||'先圈元音/辅音词块';
  return {word:norm(word),gloss:cleanGloss(own.gloss)||cleanGloss(planned.cn)||cleanGloss(known[0])||cleanGloss(course.gloss)||cleanGloss(window.COURSE_GLOSS?.[norm(word)]||window.COURSE_GLOSS?.[norm(word).replace(/[!?]+$/,'')])||cleanGloss(dictionary.gloss)||'请按教材核对中文',ipa,phonics:chunk,pos:window.COURSE_POS?.[norm(word)]||window.COURSE_POS?.[norm(word).replace(/[!?]+$/,'')]||normalizePos(own.pos)||POS_INFO[norm(word)]||normalizePos(dictionary.pos)||'',syllables:dictionary.syllables||syllableHint(word)};
}
// 主词典偶尔会漏掉 weekday 等极常见词；这一小份课程基础词兜底只在两次线上查询都无结果时使用。
// 采用英式 IPA，避免把“拼读提示”误显示为完整音标。
const COURSE_IPA_FALLBACK={
  'monday':'/ˈmʌndeɪ/','tuesday':'/ˈtjuːzdeɪ/','wednesday':'/ˈwenzdeɪ/','thursday':'/ˈθɜːzdeɪ/','friday':'/ˈfraɪdeɪ/','saturday':'/ˈsætədeɪ/','sunday':'/ˈsʌndeɪ/',
  'how':'/haʊ/','often':'/ˈɒf(ə)n/','once':'/wʌns/','twice':'/twaɪs/','ever':'/ˈevə(r)/','never':'/ˈnevə(r)/','sometimes':'/ˈsʌmtaɪmz/',
  'seven':'/ˈsevən/','o\'clock':'/əˈklɒk/','film':'/fɪlm/','star':'/stɑː(r)/','pop':'/pɒp/','clown':'/klaʊn/',
  'fattest':'/ˈfætɪst/','curlier':'/ˈkɜːliə(r)/','sweater':'/ˈswetə(r)/','naughty':'/ˈnɔːti/','winning':'/ˈwɪnɪŋ/','wake':'/weɪk/','up':'/ʌp/','doing':'/ˈduːɪŋ/'
};
function fallbackCourseIpa(term){return localIpa(term)||COURSE_IPA_FALLBACK[norm(term)]||'';}
function ipaVariantsFromEntries(entries){
  const phonetics=(entries||[]).flatMap(entry=>[
    ...(entry?.phonetics||[]).map(item=>({ipa:item?.text||'',audio:item?.audio||''})),
    entry?.phonetic?{ipa:entry.phonetic,audio:''}:null
  ]).filter(Boolean).filter(item=>looksLikeFullIpa(item.ipa));
  const pick=pattern=>normalizeIpa(phonetics.find(item=>pattern.test(String(item.audio||'')))?.ipa||'');
  return {us:pick(/(?:[_-]us[_-]|us\.mp3|en-us)/i),uk:pick(/(?:[_-]uk[_-]|uk\.mp3|en-uk|_gb[_-]|gb\.mp3)/i),single:normalizeIpa(phonetics[0]?.ipa||'')};
}
async function fetchDictionaryIpaVariants(term){
  const parts=norm(term).split(' ').filter(Boolean);
  if(parts.length>1){
    const values=await Promise.all(parts.map(fetchDictionaryIpaVariants));
    const join=key=>values.every(item=>item[key])?'/'+values.map(item=>item[key].slice(1,-1)).join(' ')+'/':'';
    return {us:join('us'),uk:join('uk'),single:join('single')};
  }
  try{
    const response=await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(term),{signal:AbortSignal.timeout(5500)});
    if(response.ok){const variants=ipaVariantsFromEntries(await response.json());if(variants.us||variants.uk||variants.single)return variants;}
  }catch{}
  const single=await fetchSecondaryDictionaryIpa(term)||fallbackCourseIpa(term);
  return {us:'',uk:'',single};
}
async function fetchSecondaryDictionaryIpa(term){
  try{
    const response=await fetch('https://freedictionaryapi.com/api/v1/entries/en/'+encodeURIComponent(term),{signal:AbortSignal.timeout(5500)});
    if(!response.ok)return '';
    const payload=await response.json();
    const list=Array.isArray(payload)?payload:(payload?.entries||payload?.data||[]);
    const candidates=(Array.isArray(list)?list:[list]).flatMap(entry=>[entry?.phonetic,entry?.ipa,...(entry?.phonetics||[]).map(x=>typeof x==='string'?x:(x?.text||x?.ipa||''))]).filter(looksLikeFullIpa);
    return normalizeIpa(candidates[0]||'');
  }catch{return '';}
}
async function fetchDictionaryIpa(term){
  const variants=await fetchDictionaryIpaVariants(term);
  return variants.uk||'';
}
async function lookupFullIpa(word){
  const parts=norm(word).split(' ').filter(Boolean);
  // 短语没有必要先查整个短语：词典往往没有该词条，直接并行查各词更快。
  if(parts.length>1){
    const values=await Promise.all(parts.map(async part=>{
      const cached=cachedFullIpa(part);
      if(cached)return cached;
      const ipa=await fetchDictionaryIpa(part);
      if(ipa)data.fullIpaCache[part]=ipa;
      return ipa;
    }));
    return values.every(Boolean)?values.join(' '):'';
  }
  return fetchDictionaryIpa(word);
}
async function primeFullIpas(items){
  if(ipaLookupRunning||typeof fetch!=='function')return;
  const words=[...new Set((items||[]).map(item=>norm(typeof item==='string'?item:item.word||'')).filter(Boolean))]
    .filter(word=>!localIpa(word)&&!data.ipaVariants?.[word]?.checked&&(ipaRetryCounts.get(word)||0)<IPA_MAX_RETRIES&&!MANUAL_IPA_VARIANTS[word]);
  if(!words.length)return;
  ipaLookupRunning=true;let changed=false;const retries=[];
  try{
    // 每批 15 个并行查询；每批完成立即刷新卡片，不再让家长等整张 60 多词清单全部结束。
    for(let index=0;index<words.length;index+=IPA_LOOKUP_BATCH_SIZE){
      const batch=words.slice(index,index+IPA_LOOKUP_BATCH_SIZE);
      const found=await Promise.all(batch.map(async word=>[word,await fetchDictionaryIpaVariants(word)]));
      let batchChanged=false;
      found.forEach(([word,variants])=>{
        const ipa=variants.uk||'';
        if(ipa){data.ipaVariants[word]={...variants,checked:true};data.fullIpaCache[word]=ipa;ipaRetryCounts.delete(word);changed=true;batchChanged=true;return;}
        const tries=(ipaRetryCounts.get(word)||0)+1;ipaRetryCounts.set(word,tries);
        if(tries<IPA_MAX_RETRIES)retries.push(word);
      });
      if(batchChanged){save();render();}
    }
  }finally{ipaLookupRunning=false;}
  if(changed){save();render();}
  if(retries.length){
    clearTimeout(ipaRetryTimer);
    ipaRetryTimer=setTimeout(()=>primeFullIpas(retries),1300);
  }
}
let glossLookupRunning=false;
async function fetchOnlineGloss(term){try{const response=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q='+encodeURIComponent(term),{signal:AbortSignal.timeout(5500)});if(!response.ok)return '';const payload=await response.json();return String(payload?.[0]?.map(item=>item?.[0]||'').join('')||'').trim();}catch{return '';}}
async function primeMissingGlosses(items){
  if(glossLookupRunning||typeof fetch!=='function')return;
  const words=[...new Set((items||[]).map(item=>norm(typeof item==='string'?item:item.word||'')).filter(Boolean))].filter(word=>String(itemFor(word).gloss||'').startsWith('请按教材'));
  if(!words.length)return;glossLookupRunning=true;let changed=false;
  try{for(let index=0;index<words.length;index+=5){const batch=words.slice(index,index+5);const found=await Promise.all(batch.map(async word=>[word,await fetchOnlineGloss(word)]));found.forEach(([word,gloss])=>{if(!gloss)return;data.dictionaryDetails[word]={...(data.dictionaryDetails[word]||{}),gloss,updatedAt:new Date().toISOString()};changed=true;});}}
  finally{glossLookupRunning=false;}
  if(changed){save();render();}
}
function masterWordInfo(word){
  const target=norm(word);
  for(const day of (window.MASTER_DAILY_PLAN||[])){
    const hit=(day.words||[]).find(x=>norm(x.word)===target);
    if(hit)return hit;
  }
  return {};
}
function dateLabel(date){const d=new Date(date+'T12:00:00');return `${date}（${WEEK[d.getDay()]}）`}
function dailyRules(record){
  const words=[...(record.errors||[]),...(record.newWords||[])];
  const ids=[...new Set(words.flatMap(ruleOf))];
  const ordered=ids.sort((a,b)=>{const ae=(record.errors||[]).filter(w=>ruleOf(w).includes(a)).length;const be=(record.errors||[]).filter(w=>ruleOf(w).includes(b)).length;return be-ae});
  const fromMaster=planRuleIds(record.masterFocus||masterPlanFor(record.date)?.focus||'');
  const selected=[...new Set([...ordered,...fromMaster])];
  const rules=(selected.length?selected:['vowel_teams','multisyllable']).slice(0,3).map(id=>({id,name:PATTERNS.find(p=>p.id===id)?.name||id,detail:RULE_DETAILS[id]||''}));rules.push({id:'video48',name:'48音标规则解读',detail:RULE_DETAILS.video48});return rules;
}
function reviewForDaily(record){
  const earlier=data.records.filter(r=>r.date<record.date).sort((a,b)=>b.date.localeCompare(a.date));
  const direct=[...new Set([...(earlier[0]?.newWords||[]),...(record.errors||[])])];
  const counts=allErrorCounts();
  const extra=Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  return [...new Set([...direct,...extra])].filter(w=>!record.newWords.includes(w)).slice(0,10);
}
function storyFor(record){
  const w=(record.newWords||[]); const a=w[0]||'photo',b=w[1]||'show',c=w[2]||'model',d=w[3]||'singer',e=w[4]||'asleep';
  const review=reviewForDaily(record).slice(0,3);
  // 前两天与目前总表完全步；后续继续用同一条“少年赛队”主线，而不是重复同一种句。
  if(record.date==='2026-11-09')return {title:'赛车队的第一张线索',en:'Leo took a photo of a tiny model car at the school show. A young singer smiled at him. After the show, the singer was asleep beside the car. Leo put the photo in his Adventure Notebook.',cn:'Leo 在学校展示会上拍了一辆模型车的照片。一位年轻歌手朝微笑。展示会结束后，歌手在车睡着了。Leo 把照片放进了《冒险记》。',review,questions:['1. What did Leo take at the school show?','2. Who was asleep beside the car?','3. 圈出 ph、sh、eesl 中的两个组合，说出读音。']};
  if(record.date==='2026-11-10')return {title:'湖边的隐藏赛道',en:'After school, Leo drove his small model car across the grass. The ground near the lake was soft. A leaf landed on the map, and two leaves pointed to a hidden path. Leo remembered the photo and called the singer. Together, they found the key to the next race.',cn:'放学后，Leo 驾驶小模型车穿过草地。湖边的地面很软。一片叶子落在地图上，两片叶子指向一条隐藏的小路。Leo 想起张照片，叫来了歌手。他们一起到了下一场比赛的钥匙。',review,questions:['1. Where was the ground soft?','2. What pointed to the hidden path?','3. 圈出 gr、ou、a_e、ea 和词尾 -s，任选两说出读音。']};
  if(record.date==='2026-11-12')return {title:'田野边的晨读',en:'At dawn, Leo was reading near the field. His friends were playing outside, but Leo was doing his homework. They were using a map to find the old gate. After the walk, they were eating breakfast together.',cn:'清晨，Leo 在田野边阅读。朋友们在外面玩耍，但 Leo 正在做作业。他们用一张地图寻找旧大门。散步后，他们一起吃早餐。',review,questions:['1. Leo was reading near where?','2. What were the children using?','3. 圈出 reading、playing、doing、using、eating 中的 -ing。']};
  const plots=[
    {title:'拖拉机的晨光任务',en:`At dawn, Leo saw a ${a} near the field. It had to cross a ${b} before the race. His friend was ${c}, but the map was ${d}. A ${e} sound came from the old gate. Leo followed it and found a safe road.`,cn:`清晨，Leo 在田野旁看见一个${a}。它必须穿过${b}才能到赛道。他的朋友${c}，但地图上有${d}。旧门后传来${e}的声音。Leo 顺声音找到了安全的路。`},
    {title:'车库里的新任务',en:`Leo put the ${a} in his race bag. On the way, he found ${b}. The team used ${c} to solve a small problem. Then ${d} gave Leo a clue about ${e}. The next part of the adventure began.`,cn:`Leo 把${a}放进赛车包。路上他发现了${b}小队用${c}解决了一个小问题。随，${d}给了 Leo 关于${e}的线索。冒险的下一段开始了。`},
    {title:'点前的选择',en:`The road was quiet when Leo checked the ${a}. He and Max saw ${b} near ${c}. They did not rush. ${d} helped them read the signs, and ${e} showed the final turn. The team reached the finish line together.`,cn:`Leo 查看${a}时，路上很安静。和 Max 在${c}附近看到了${b}。他们没有着急。${d}帮助他们读懂路标${e}指向最后一个转弯。小队一起达终点。`}
  ];
  const n=Math.max(0,data.records.findIndex(r=>r.date===record.date)); const plot=plots[n%plots.length];
  return {title:plot.title,en:plot.en,cn:plot.cn,review,questions:['1. 用中文说说这次任务遇到了什么。','2. 找出今天的两个新词并读出来。','3. 找一处昨天词或错词，圈出其中的字母组合。']};
}
function dailyCardMarkup(record){
  // 错词再次进入复习时，继续带出长已经录入的中文和音标。
  const metas=allMetas();
  const newItems=(record.newWords||[]).map(w=>itemFor(w,metas));
  const reviewItems=reviewForDaily(record).map(w=>itemFor(w,metas));
  const masterFocus=record.masterFocus||masterPlanFor(record.date)?.focus||'';
  const rules=dailyRules(record), rec=khanRecommendation(weakness(),masterFocus), story=storyFor(record);
  const curve=CURVE.map(n=>plus(record.date,n)).join('、');
  return `<div class="daily-print"><div class="daily-top"><b>日期：${dateLabel(record.date)}</b><span>姓名：____________</span></div>${masterFocus?`<p class="master-focus"><b>总表当天重点：</b>${escapeHtml(masterFocus)}。网页会结合这个重点与累计错词决定今日练习。</p>`:''}<h3>① 今天 5 个新词：先读词块，再写单词</h3><table class="daily-table"><thead><tr><th>英文</th><th>中文</th><th>音标</th><th>词块/规则</th><th>默写一遍</th></tr></thead><tbody>${newItems.map(x=>`<tr><td><b>${highlightEnglish(x.word)}</b></td><td>${escapeHtml(x.gloss)}</td><td>${highlightIpa(x.ipa)}</td><td>${escapeHtml(x.chunk)}</td><td></td></tr>`).join('')}</tbody></table><h3>② 今天复习词：默写后圈出词块</h3><p class="review-words">${reviewItems.map((x,i)=>`${i+1}. ${highlightEnglish(x.word)}（${escapeHtml(x.gloss)}；${highlightIpa(x.ipa)}）`).join('　')||'今天暂无历史复习词；明天开始会自动加入。'}</p><h3>③ 今天只学这 ${rules.length} 条规则</h3><ol class="rule-list daily-rules">${rules.map(r=>`<li><b>${escapeHtml(r.name)}</b>：${escapeHtml(r.detail)}</li>`).join('')}</ol><p class="red-tip">重点：孩子要能“圈组合 → 说音标/音素 → 读陌生词 → 写一个同规律陌生词”。会默写见过的词，不等于会规则。</p><h3>④ 规则小练（8–10 分钟）</h3><ol class="rule-list"><li>圈出今天新词里的字母组合，说出对应音标。</li><li>每个组合找一个学过的词，读一遍再遮住写一遍。</li><li>说不出组合读音的，回到第③部分再练。</li></ol><h3>⑤ 冒险小阅读：《${escapeHtml(story.title)}》</h3><p class="story-en">${storyReader(story.en)}</p><p>${escapeHtml(story.cn)}</p><p class="curve-note"><b>本篇词汇：</b>今天新词 ${newItems.map(x=>escapeHtml(x.word)).join('、')}；复习词 ${story.review?.map(escapeHtml).join('、')||'无'}。</p><ol class="rule-list">${story.questions.map(q=>`<li>${escapeHtml(q)}</li>`).join('')}</ol><p class="curve-note">本日新词后续复习日期：<b>${curve}</b>。错词自动追加到次日，并继续按曲线出现。</p></div>`;
}
function currentDailyRecord(target,list){
  const saved=data.records.find(r=>r.date===target);
  const master=masterPlanFor(target),next=masterPlanFor(plus(target,1));
  return {...(saved||{}),date:target,
    newWords:(master?.words||saved?.newWords||[]).map(x=>typeof x==='string'?x:x.word),
    newItems:master?.words||saved?.newItems||[],
    nextNewWords:(next?.words||saved?.nextNewWords||[]).map(x=>typeof x==='string'?x:x.word),
    nextNewItems:next?.words||saved?.nextNewItems||[],
    errors:saved?.errors||[],errorItems:saved?.errorItems||[],
    dictationItems:cloneItems(list),reviewedWords:cloneItems(list).map(x=>norm(x.word)),
    masterFocus:master?.focus||saved?.masterFocus||''};
}
function worksheetHtml(title,body){return `<!doctype html><html><head><meta charset="utf-8"><meta name="color-scheme" content="only light"><title>${escapeHtml(title)}</title><style>:root{color-scheme:only light}*{ -webkit-print-color-adjust:exact;print-color-adjust:exact;forced-color-adjust:none}html,body{background:#fff!important;color:#111!important}body{font-family:'Microsoft YaHei','PingFang SC',sans-serif;color:#111;margin:18mm;font-size:12pt;line-height:1.6}h1{text-align:center;font-size:20pt}h2{font-size:15pt;border-bottom:1px solid #1c5e4f;padding-bottom:3px}h3{font-size:13pt;margin:14px 0 6px;color:#155346}table{border-collapse:collapse;width:100%;font-size:10.5pt}th,td{border:1px solid #333;padding:6px;vertical-align:top}th{background:#eaf4f0}.daily-top{display:flex;justify-content:space-between;border-bottom:1px solid #333;padding-bottom:6px}.daily-table td:last-child{height:30px}.review-words{padding:8px;background:#f4f8f5}.red-tip{color:#b00020;font-weight:bold;background:#fff1f1;padding:8px}.story-en{font-family:Arial,sans-serif}.curve-note{background:#fff6d9;padding:8px}@page{size:A4;margin:14mm}</style></head><body><h1>${escapeHtml(title)}</h1>${body}</body></html>`}
function downloadDoc(name,html){const blob=new Blob(['\ufeff',html],{type:'application/msword;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
function openPrint(title,body){const win=window.open('','_blank');if(!win){alert('浏览器阻了新页面，请允许弹出窗口后再，或改用“导出 WPS”。');return}win.document.write(worksheetHtml(title,body));win.document.close();win.focus();setTimeout(()=>win.print(),350)}
function removeMojibake(){
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(node=>{node.nodeValue=node.nodeValue.replace(/\uFFFD+/g,'');});
}
function pendingCorrectionDates(){return correctionDates().filter(day=>day<realToday()&&dayPreference(day).dictate&&!data.records.some(record=>record.date===day));}
function renderPendingCorrections(){
  const box=$('pendingCorrection');if(!box)return;
  const pending=pendingCorrectionDates();
  box.hidden=!pending.length;if(!pending.length)return;
  const first=pending.at(-1);$('pendingCorrectionText').textContent=`有 ${pending.length} 天待补批改，最早是 ${dateLabel(first)}。补批改后会自动更新后续未批改清单。`;
  $('openPendingCorrection').onclick=()=>{selectedDate=first;fill();setTimeout(()=>$('correctionBox').scrollIntoView({behavior:'smooth',block:'start'}),0);};
}
function pasteWords(list){
  return [...new Set((list||[]).map(item=>norm(typeof item==='string'?item:item.word)).filter(Boolean))];
}
function planComposition(list){
  const result={newWords:0,errors:0,unfamiliar:0,focus:0,mastered:0,other:0};
  (list||[]).forEach(item=>{
    const tag=String(typeof item==='string'?'':item.tag||'');
    if(/新词|必默/.test(tag))result.newWords++;
    else if(/错词|历史/.test(tag))result.errors++;
    else if(/不熟|未掌握/.test(tag))result.unfamiliar++;
    else if(/已掌握/.test(tag))result.mastered++;
    else if(/规律/.test(tag))result.focus++;
    else result.other++;
  });
  return result;
}
function compositionText(list){
  const counts=new Map();
  for(const item of list){
    const tag=item.tag||'';
    const key=tag.includes('家长')?'家长新增':/新词|必默/.test(tag)?'新词':tag.includes('错词')?'错词复习':
      tag.includes('积压')?'积压补习':tag.includes('已掌握')?'已掌握抽查':'近期复习';
    counts.set(key,(counts.get(key)||0)+1);
  }
  return Array.from(counts,([k,n])=>k+' '+n).join(' · ')||'暂无安排';
}
function renderPasteList(){
  const box=$('pasteWordList');if(!box)return;
  const {target,list}=currentPlan(),words=pasteWords(list);
  const audit=reviewMode?null:planHealth(target,list);
  box.value=audit&&!audit.ok?'':words.join('\n');const starNames=list.filter(x=>x.starMeaning).map(x=>x.word);
  $('pasteWordCount').textContent=`${dateLabel(target)} · 共 ${words.length} 个词（${compositionText(list)}；每行一个，可直接粘贴；与下方本次批改单完全一致）${starNames.length?'；★意思词 '+starNames.join('、')+' 只写中文意思':''}`;
  if(audit&&list.length)$('pasteWordCount').textContent+=' '+audit.note;
  const nextBox=$('nextPasteWordList');if(!nextBox)return;
  const next=nextPlan(),nextWords=next.awaitingCorrection?[]:pasteWords(next.list);
  nextBox.value=!next.awaitingCorrection&&!planHealth(next.target,next.list).ok?'':nextWords.join('\n');
  $('nextPasteWordCount').textContent=next.awaitingCorrection?'请先保存当天的批改结果；系统会依据错词和记忆曲线生成下一次清单。':`${dateLabel(next.target)} · 共 ${nextWords.length} 个词（${compositionText(next.list)}；每行一个，可直接粘贴）`;
  $('nextPasteBadge').textContent=next.awaitingCorrection?'待当天批改':`已生成 · ${nextWords.length} 词`;
}
async function copyTextFrom(boxId,emptyMessage,successMessage){
  const box=$(boxId),text=box?.value||'';
  if(!text){alert(emptyMessage);return;}
  try{await navigator.clipboard.writeText(text);showSaveToast(successMessage);}
  catch{box.focus();box.select();document.execCommand('copy');showSaveToast(successMessage);}
}
async function copyPasteWords(){return copyTextFrom('pasteWordList','当前没有可复制的默写词。','已复制本次默写词，可直接粘贴到其他软件。');}
async function copyNextPasteWords(){
  const next=nextPlan();
  if(next.awaitingCorrection||!next.list.length){
    alert('请先保存当天批改结果，再复制下一次待默写词。');
    return;
  }
  // 点击复制即冻结这份排序；第二天批改页、打印作业和复制文本读取同一份清单。
  freezeIssuedPlan(next.target,next.list,'copy');
  save();
  return copyTextFrom('nextPasteWordList','请先保存当天批改结果，再复制下一次待默写词。','已复制下一次待默写词；明天批改会保持完全相同的顺序。');
}

// 错因分析：按字母组合统计历史错误，指出最弱组合并给出同规则练习词。
function renderWeakCombos(){
  const box=document.getElementById('weakCombos');if(!box)return;
  const counts={};
  (data.records||[]).forEach(r=>Object.entries(r.letterErrors||{}).forEach(([word,indices])=>{
    (indices||[]).forEach(i=>{if(i<0)return;const pair=String(word).slice(Math.max(0,i-1),i+2).replace(/[^a-z]/gi,'');if(pair.length>=2)counts[pair.toLowerCase()]=(counts[pair.toLowerCase()]||0)+1;});
  }));
  const top=Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,3);
  if(!top.length){box.innerHTML='';return;}
  box.innerHTML='<h3>本周最弱字母组合</h3><p class="help">'+top.map(([pair,n])=>'<b>'+escapeHtml(pair)+'</b> 错 '+n+' 次').join('；')+'。建议每天挑一个组合，用规则卡读例词，再听写2个没背过的同组合词做迁移检验。</p>';
}
// 订正闭环：保存批改后当场订正错词（朗读→拼读→遮写确认）。
function wrongLettersHtml(word,indices){
  const set=new Set(indices||[]),all=set.has(-1);
  return [...String(word)].map((ch,i)=>(all||set.has(i))?'<span style="color:#d32f2f;font-weight:700">'+escapeHtml(ch)+'</span>':escapeHtml(ch)).join('');
}
function showCorrectionLoop(errors,letterErrors,gradeDate){
  const box=document.getElementById('correctionLoop');if(!box)return;
  if(!errors.length){box.hidden=true;box.innerHTML='';return;}
  box.hidden=false;
  const date=gradeDate||realToday();
  const _counts=allErrorCounts();errors=[...errors].sort((a,b)=>(_counts[norm(b)]||0)-(_counts[norm(a)]||0));const detail=errors.map(w=>{const idx=(letterErrors||{})[norm(w)]||[];const letters=idx.includes(-1)?'整词':idx.map(i=>String(w)[i]).filter(Boolean).join('、');return {w,idx,letters};});
  box.innerHTML='<details><summary><h3 style="display:inline">❌ 本次错词（点开看）</h3></summary>'+
    '<div id="wrongDetail">'+detail.map(d=>{const it=itemFor(d.w,allMetas());const hint=wrongPhonemeHint(d.w,d.idx);return '<div data-speak="'+escapeHtml(d.w)+'" style="cursor:pointer"><div class="wd-word">'+wrongLettersHtml(d.w,d.idx)+' <span class="help">错：'+escapeHtml(d.letters||'未点字母')+'</span></div><div class="wd-meta">'+highlightIpa(it.ipa||fallbackCourseIpa(d.w))+' '+escapeHtml(it.gloss||'')+'</div><div class="wd-phonics">'+phonicsBreakdownHtml(d.w)+'</div>'+(hint?'<div class="wd-phonics">🔑 '+hint+'</div>':'')+'</div>'}).join('')+'</div>'+
    '<p><button type="button" id="copyWrongRich">复制错词（带红字）</button> <button type="button" id="copyWrongPlain">复制纯文本</button></p>'+
    '<details open><summary>✏️ 一键订正练习：看一遍 → 遮住写 → 检查（写对得 ⭐1）</summary><div id="fixPractice">'+detail.map((d,n)=>{const it=itemFor(d.w,allMetas());const hint=wrongPhonemeHint(d.w,d.idx);const got=starLedgerHas('fix:'+date+':'+norm(d.w));return '<div class="fix-card'+(got?' done':'')+'" data-fix-card="'+n+'"><div class="fix-word phonics-word">'+phonicsBreakdownHtml(d.w)+'</div><div class="fix-hint">'+highlightIpa(it.ipa||fallbackCourseIpa(d.w))+' '+escapeHtml(it.gloss||'')+(hint?'<br>🔑 '+hint:'')+'</div><div class="fix-row"><button type="button" class="secondary compact" data-fix-cover="'+n+'">🙈 遮住写一写</button><input class="fix-input" data-fix-input="'+n+'" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="在这里写这个词" aria-label="订正默写 '+escapeHtml(d.w)+'"><button type="button" class="primary compact" data-fix-check="'+n+'">检查</button><span class="fix-msg" data-fix-msg="'+n+'">'+(got?'✅ 已订正 ⭐+1':'')+'</span></div></div>'}).join('')+'</div>'+
    '<p class="help" id="loopProgress"></p></details>';
  const plain=detail.map(d=>d.w+'（错：'+(d.letters||'未点字母')+'）').join('\n');
  const html=detail.map(d=>wrongLettersHtml(d.w,d.idx)+'（错：'+escapeHtml(d.letters||'未点字母')+'）').join('<br>');
  const copyRich=document.getElementById('copyWrongRich'),copyPlain=document.getElementById('copyWrongPlain');
  if(copyPlain)copyPlain.onclick=async()=>{try{await navigator.clipboard.writeText(plain);showActionToast('已复制错词纯文本。');}catch(e){prompt('复制下面内容：',plain);}};
  if(copyRich)copyRich.onclick=async()=>{try{await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([plain],{type:'text/plain'})})]);showActionToast('已复制错词，粘贴到微信/WPS会保留红字。');}catch(e){try{await navigator.clipboard.writeText(plain);showActionToast('此浏览器不支持带格式复制，已复制纯文本。');}catch(_){prompt('复制下面内容：',plain);}}};
  const update=()=>{const cards=box.querySelectorAll('.fix-card'),done=[...cards].filter(x=>x.classList.contains('done')).length;const p=document.getElementById('loopProgress');if(p)p.textContent=done===cards.length?'🎉 全部订正完成，星星到账！':'已订正 '+done+' / '+cards.length;};
  detail.forEach((d,n)=>{
    const card=box.querySelector('[data-fix-card="'+n+'"]'),input=box.querySelector('[data-fix-input="'+n+'"]'),msg=box.querySelector('[data-fix-msg="'+n+'"]');
    box.querySelector('[data-fix-cover="'+n+'"]').onclick=()=>{card.classList.toggle('covered');input.focus();};
    const check=()=>{
      if(norm(input.value)===norm(d.w)){
        card.classList.remove('covered');card.classList.add('done');input.classList.remove('bad');
        const fresh=awardStars('fix:'+date+':'+norm(d.w),1);
        msg.textContent=fresh?'✅ 写对啦 ⭐+1':'✅ 写对啦（这颗星已领过）';
      }else{
        input.classList.add('bad');
        msg.textContent='再想想：错的是 '+(d.letters||'这个词')+'，看上面的 🔑 提示再写一次。';
      }
      update();
    };
    box.querySelector('[data-fix-check="'+n+'"]').onclick=check;
    input.addEventListener('keydown',e=>{if(e.key==='Enter')check();});
  });
  update();
  box.scrollIntoView({behavior:'smooth',block:'center'});
}
function renderLatestWrong(){const r=[...(data.records||[])].filter(x=>x.errors&&x.errors.length).sort((a,b)=>b.date.localeCompare(a.date))[0];if(r)showCorrectionLoop(r.errors,r.letterErrors||{},r.date);}
function render(){rebuildWordState();renderWeakCombos();renderCourseProgress();const {target,list}=currentPlan(),next=nextPlan(); const dailyRecord=currentDailyRecord(target,list); const last=data.records.at(-1); const ws=weakness(); const targetFocus=masterPlanFor(target)?.focus||''; const rec=khanRecommendation(ws,targetFocus);
  renderCorrectionPicker();renderPendingCorrections();renderPasteList();renderCurriculumManager();renderCustomWordsManager();renderDaySchedule();renderRestToggles();renderStudyShiftHint();
  ['plan'].forEach(id=>$(id).classList.remove('hidden'));
  if(last||Object.values(data.tests||{}).some(x=>x!=='')){['analysis','checkPlan','weekend','history','progress','weekReport'].forEach(id=>$(id).classList.remove('hidden'));}
  $('nextDate').textContent='（'+next.target+'）';
  const late=target<realToday(),skipDictation=!reviewMode&&!dayPreference(target).dictate;
  $('lateCorrectionHint').textContent=late?`正在补录 ${dateLabel(target)}：保存后会按补录的错词重新生成 ${dateLabel(plus(target,1))} 起尚未批改的复习清单。`:'';
  $('saveAndPlan').textContent=late?`③ 保存 ${target} 的错词，并生成 ${plus(target,1)} 复习`:'③ 保存错词并生成下一次复习';
  const currentPasteCard=$('pasteCard');
  if(currentPasteCard){currentPasteCard.classList.toggle('hidden',skipDictation);currentPasteCard.hidden=skipDictation;}
  ['correctionBox','saveAndPlan'].forEach(id=>$(id)?.classList.toggle('hidden',skipDictation));
  const nextPasteCard=$('nextPasteCard');
  // 跳过默写时仅展示紧凑摘要；家长需要核对或复制时再点开，避免把整份清单和详细卡片重复铺开。
  if(nextPasteCard){nextPasteCard.open=skipDictation;}
  const nextPasteHeading=$('nextPasteHeading');
  if(nextPasteHeading)nextPasteHeading.textContent=skipDictation?'下一次待默写词 · 已自动生成（点击查看 / 复制）':'下一次待默写词 · 保存当天批改后自动生成';
  // 单词卡是每日核对和批改的核心内容：即使当天不默写，也始终完整显示。
  const planCard=$('plan');
  if(planCard){planCard.classList.remove('hidden');planCard.hidden=false;}
  const skipNotice=$('skipDictationNotice');
  if(skipNotice){
    skipNotice.classList.toggle('hidden',!skipDictation);
    skipNotice.textContent=skipDictation?`今天已安排“不默写”：无需出题、无需批改。下一次默写已生成在 ${dateLabel(next.target)}，共 ${next.list.length} 个词；点开下方“下一次待默写词”即可核对或复制。`:'';
  }
  const words=next.list.length?next.list:[];
  $('planSummary').textContent=next.awaitingCorrection?'等待今天批改后生成':compositionText(words);
  const state=data.wordState||rebuildWordState();
  const metas=allMetas();$('dictationList').innerHTML=words.map((x,i)=>{const progress=state[norm(x.word)],detail=itemFor(x.word,metas),ruleHint=phonicsRuleHint(x.word,detail.ipa,detail.phonics);const reason=(x.tag||'').includes('错词')?'因上次默写出错，需要优先复习':(x.tag||'').includes('新词')?'新学习的单词，首次进入默写':'按间隔复习曲线抽取';const status=progress?`${reason}｜已错 ${progress.errors} 次；下次复习 ${progress.nextDue}`:`${reason}｜首次出现或基础抽查`;return `<div class="word"><div class="word-title"><b>${i+1}.</b> <span class="phonics-word">${phonicsBreakdownHtml(x.word)}</span> <button type="button" class="speak-word" data-speak="${escapeHtml(x.word)}" aria-label="朗读 ${escapeHtml(x.word)}">🔊</button><button type="button" class="dictionary-detail-button" data-dictionary-detail="${escapeHtml(x.word)}">拼读练习</button><span class="tag">${escapeHtml(x.tag||'')}</span></div><small class="word-detail">${ipaStatusHtml(x.word,detail.ipa)} ｜ 中文：${escapeHtml(detail.gloss||'请按教材核对中文')}</small><small class="phonics-detail">规则提示：${escapeHtml(ruleHint)}</small><small class="word-status">${escapeHtml(status)}</small></div>`}).join('')||(next.awaitingCorrection?'<p>请先勾选今天写错的单词并点击“保存错词并生成明天复习”。保存后，系统才会根据今天的结果、历史错词和记忆曲线生成下一次清单。</p>':'<p>暂时没有需要默写的单词。</p>');
  primeFullIpas(words);primeMissingGlosses(words);
  const health=planHealth(next.target,words);
  $('planNote').textContent=next.awaitingCorrection?'保存批改后生成下一次默写。':'共 '+words.length+' 个。'+health.note;
  const detailedErrorHtml=renderLetterErrorAnalysis();
  $('weaknessContent').innerHTML=renderDailyParentFocus(ws)+(ws.length?`<details class="all-weakness"><summary>查看完整规则统计</summary>${ws.map(w=>`<div class="weak"><b>${w.name}<br><span class="score-bad">累错误 ${w.count} 次；近7次记录 ${w.recent} 次</span></b><span>${w.why}<br><small>建议检验：${w.test}</small></span></div>`).join('')}</details>`:'<p>还没有录入错词。录后会按字母组合、元音、音节、短语、词尾和不规则词形自动分析。</p>')+detailedErrorHtml;

  const t=data.tests||{}; const rows=[['字母组合认',t.combo,10,8],['陌生词读写',t.decode,10,8],['Magic e 对比',t.magic,4,3],['多音节拆分',t.syllable,5,4]]; $('checkContent').innerHTML='<p><b>系统根据当前最的薄弱项生成：</b></p><ol class="rule-list">'+autoChecks(ws).map(x=>`<li>${x}</li>`).join('')+'</ol><p><b>您填写过的检验结果：</b></p><ul class="rule-list">'+rows.map(([name,score,total,pass])=>`<li><b>${name}</b>：${score??'未填'} / ${total}，${score!==undefined&&score!==''?(+score>=pass?'<span class="score-good">达到规则掌握线</span>':'<span class="score-bad">未达标：回到 Main/Basic + 陌生词纸笔练习</span>'):'可不填；系统已按错词自动整。'}</li>`).join('')+'</ul>';
  const totalErrors=data.records.reduce((n,r)=>n+r.errors.length,0);$('weekendContent').innerHTML=`<p>已记录 ${data.records.length} 天，累错词次数 ${totalErrors}。周末从所错误词中抽20个，再从“已掌握”抽10个，并做一次本页的规则检验。</p><ul class="rule-list"><li><b>如果旧词会写、陌生词不行：</b>纸笔习要改为规则卡 + 陌生词读写；汗做 Main/Basic，不刷 Practice。</li><li><b>如果陌生词能读写、旧词仍错：</b>规律已会，继续按次日/第3天/第7天默写，不增加新规则。</li><li><b>如果多音节、词组空格常错：</b>每题默写前先口头“拍音节 / 说词块”，不要直接整词硬写。</li></ul>`;
  $('soundCardContent').innerHTML=SOUNDS.map(s=>`<div class="sound"><small><b>${s[0]}</b></small><b>${s[1]}</b> <em>${s[2]}</em><small>例词：${s[3]}<br>${s[4]}</small></div>`).join('');
  renderHistory();renderAutoBackups();renderProgress();renderLearningStatus();renderCurriculumNotice();renderDiagnostics();const weekly=weeklyReport();$('weekReportContent').innerHTML=weekly.html;removeMojibake();
}
function weeklyReport(){
  const records=[...data.records].sort((a,b)=>a.date.localeCompare(b.date)).slice(-7),reviewed=records.reduce((n,r)=>n+(r.reviewedWords||r.newWords||[]).length,0),errors=records.reduce((n,r)=>n+(r.errors||[]).length,0);
  const top=Object.entries(records.flatMap(r=>r.errors||[]).reduce((m,w)=>(m[norm(w)]=(m[norm(w)]||0)+1,m),{})).sort((a,b)=>b[1]-a[1]).slice(0,10);
  const rate=reviewed?Math.round((1-errors/reviewed)*100):0,letter=letterErrorAnalysis(),focus=weakness().slice(0,2).map(item=>item.name).join('、')||'暂无明显集中难点';
  const letterHint=letter.topSegments?.length?letter.topSegments.slice(0,3).map(item=>item.part+'（'+item.count+'次）').join('、'):(letter.spaceCount?'短语空格':'尚未记录具体错字母');
  const suggestion=errors===0?'本周默写表现稳定；下周继续按清单完成巩固即可。':('下周先复习：'+(top.slice(0,5).map(([word])=>word).join('、')||'本周错词')+'；默写时重点检查：'+focus+'。');
  return {records,html:'<div class="parent-week-summary"><h3>家长本周小结</h3><p><b>学习情况：</b>完成 '+records.length+' 天，默写 '+reviewed+' 词次，正确率约 '+rate+'%。</p><p><b>本周高频错词：</b>'+(top.length?top.map(([word,count])=>escapeHtml(word)+'（'+count+'次）').join('、'):'本周暂无错词。')+'</p><p><b>已点选的易错字母/组合：</b>'+escapeHtml(letterHint)+'。</p><p><b>下周怎么做：</b>'+escapeHtml(suggestion)+'</p></div>'};
}
function renderProgress(){
  const box=$('progressContent');if(!box)return;
  const records=data.records||[], reviewed=records.reduce((n,r)=>n+(r.reviewedWords||r.newWords||[]).length,0), errors=records.reduce((n,r)=>n+(r.errors||[]).length,0);
  const rate=reviewed?Math.round((1-errors/reviewed)*100):0, reinforced=Object.values(data.wordState||rebuildWordState()).filter(x=>x.stage>=3).length;
  box.innerHTML=records.length?`<div class="progress-grid"><div><b>${rate}%</b><span>累计默写正确率</span></div><div><b>${reviewed}</b><span>已默写词次</span></div><div><b>${errors}</b><span>累计错词次</span></div><div><b>${reinforced}</b><span>完成3轮巩固</span></div></div>`:'<p>保存第一批改结果后，这里会显示学习变化。</p>';
}
// 课程级别只用来标注词的来源；“掌握/巩固”一律以家长实际批改为准。
function learningLevelOf(word){
  const raw=window.MASTERY_BASELINE||{};const target=norm(word);
  for(const [key,label] of [['level0','0级'],['level1','1级'],['level2','2级']]){
    const list=Array.isArray(raw?.[key]?.learned)?raw[key].learned:[];
    if(list.map(norm).includes(target))return label;
  }
  return (data.parentAddedLedger||[]).some(item=>norm(item?.word||'')===target)?'家长新增':'课程词';
}

// 学习汇总只读取家长保存过的批改；不使用背单词软件的“掌握”结论，也不把课程预设当成实际表现。
function reviewedWordsFromRecord(record){
  const source=record.reviewedWords?.length?record.reviewedWords:(record.dictationItems?.length?record.dictationItems:record.newWords||[]);
  return source.map(item=>norm(typeof item==='string'?item:item?.word)).filter(Boolean);
}
function actualErrorSummary(){
  const byWord={},lastDate={};
  (data.records||[]).forEach(record=>(record.errors||[]).forEach(raw=>{
    const word=norm(raw);if(!word)return;
    byWord[word]=(byWord[word]||0)+1;
    if(record.date>(lastDate[word]||''))lastDate[word]=record.date;
  }));
  return {byWord,lastDate};
}
function curveLabel(word,state){
  const entry=state[norm(word)];
  if(entry?.stage>=3)return '完成3轮巩固';
  if(entry?.errors>0)return '错词曲线中';
  return '间隔抽查中';
}
function renderLearningSummary(){
  const content=$('learningSummaryContent');if(!content)return;
  const records=data.records||[],metas=allMetas(),state=data.wordState||rebuildWordState();
  if(!records.length){content.innerHTML='<p class="help">还没有已保存的家长批改记录。保存一次批改后，这里会自动出现错词、规则和级别汇总。</p>';return;}
  const {byWord,lastDate}=actualErrorSummary();
  const reviewed=[...new Set(records.flatMap(reviewedWordsFromRecord))];
  const ranked=Object.entries(byWord).sort((a,b)=>b[1]-a[1]||String(lastDate[b[0]]).localeCompare(String(lastDate[a[0]]))||a[0].localeCompare(b[0]));
  const topWords=ranked.slice(0,20).map(([word,count],index)=>{
    const detail=itemFor(word,metas),level=learningLevelOf(word);
    return `<li><b>${index+1}. ${escapeHtml(word)}</b><span>${escapeHtml(detail.gloss||'中文待补充')}</span><small>${escapeHtml(level)}｜错 ${count} 次｜最近 ${escapeHtml(lastDate[word]||'—')}｜${escapeHtml(curveLabel(word,state))}</small></li>`;
  }).join('')||'<li class="summary-empty">暂无错词记录。</li>';
  const rules=weakness().map(rule=>{
    const words=ranked.filter(([word])=>ruleOf(word).includes(rule.id)).slice(0,14).map(([word,count])=>{
      const detail=itemFor(word,metas);return `${escapeHtml(word)}（${count}次${detail.gloss?'｜'+escapeHtml(detail.gloss):''}）`;
    }).join('、');
    return words?`<details class="summary-rule"><summary><b>${escapeHtml(rule.name)}</b><span>累计 ${rule.count} 次｜近 7 次 ${rule.recent} 次</span></summary><p>${escapeHtml(rule.why)}</p><p><b>对应单词：</b>${words}</p></details>`:'';
  }).filter(Boolean).join('')||'<p class="summary-empty">暂无可归类的规则性错误。</p>';
  const letters=letterErrorAnalysis();
  const segmentText=letters.topSegments.length?letters.topSegments.map(item=>`${escapeHtml(item.part)}（${item.count}次｜${escapeHtml(item.example)}${item.sound?'｜'+escapeHtml(item.sound):''}）`).join('、'):'暂未点选具体字母或组合';
  const letterText=letters.topLetters.length?letters.topLetters.map(([letter,count])=>`${escapeHtml(letter)}（${count}次）`).join('、'):'暂无';
  const levels=['0级','1级','2级','家长新增','课程词'].map(level=>{
    const words=reviewed.filter(word=>learningLevelOf(word)===level);if(!words.length)return '';
    const stable=words.filter(word=>(state[word]?.stage||0)>=3).length;
    const chips=words.sort((a,b)=>a.localeCompare(b)).map(word=>{const detail=itemFor(word,metas);return `<span class="summary-word-chip">${escapeHtml(word)}${detail.gloss?` · ${escapeHtml(detail.gloss)}`:''}<small>${escapeHtml(curveLabel(word,state))}</small></span>`;}).join('');
    return `<details class="summary-level"><summary><b>${escapeHtml(level)}</b><span>实际默写 ${words.length}｜完成3轮巩固 ${stable}｜继续巩固 ${words.length-stable}</span></summary><div class="summary-word-chips">${chips}</div></details>`;
  }).filter(Boolean).join('')||'<p class="summary-empty">已默写词暂未能对应到课程级别。</p>';
  const totalErrors=ranked.reduce((sum,[,count])=>sum+count,0),inCurve=Object.values(state).filter(item=>item.nextDue).length;
  content.innerHTML=`<div class="summary-overview-grid"><div><b>${records.length}</b><span>已保存批改天数</span></div><div><b>${reviewed.length}</b><span>实际默写不同词</span></div><div><b>${totalErrors}</b><span>累计错词次数</span></div><div><b>${inCurve}</b><span>仍在复习曲线中</span></div></div><section class="summary-section"><h3>错误最多的单词</h3><p class="help">按家长保存的错误次数排序；同次数时优先显示最近写错的词。</p><ol class="summary-word-rank">${topWords}</ol></section><section class="summary-section"><h3>错误规则与对应单词</h3><p class="help">点开一项即可看该规则的例词；这只是从真实错词归纳，不会自动判断孩子“不会”。</p>${rules}</section><section class="summary-section"><h3>家长已点选的错字母／组合</h3><p><b>连续组合：</b>${segmentText}</p><p><b>单个字母：</b>${letterText}${letters.spaceCount?`；短语空格 ${letters.spaceCount} 次`:''}${letters.topWhole.length?`；整词不会：${letters.topWhole.map(([word,count])=>escapeHtml(word)+'（'+count+'次）').join('、')}`:''}。</p><p class="help">这一块只统计您实际点过的位置；没点的位置不会被系统猜成错误。</p></section><section class="summary-section"><h3>按课程级别的实际默写情况</h3><p class="help">级别只标注词的课程来源；“巩固”完全以家长批改结果和复习曲线计算。点开可查看对应单词。</p>${levels}</section>`;
}
function renderLearningStatus(){
  const box=$('learningStatus'),content=$('learningStatusContent');if(!box||!content)return;
  const records=(data.records||[]);
  if(!records.length){box.hidden=true;return;}
  const reviewed=records.flatMap(record=>record.reviewedWords?.length?record.reviewedWords:(record.dictationItems||[]).map(item=>typeof item==='string'?item:item.word)).map(norm).filter(Boolean);
  const uniqueReviewed=[...new Set(reviewed)];const errors=records.reduce((sum,record)=>sum+(record.errors||[]).length,0);
  const recent=records.slice(-7);const recentReviewed=recent.reduce((sum,record)=>sum+(record.reviewedWords?.length?record.reviewedWords.length:(record.dictationItems||[]).length),0);const recentErrors=recent.reduce((sum,record)=>sum+(record.errors||[]).length,0);
  const state=data.wordState||rebuildWordState();const stable=uniqueReviewed.filter(word=>(state[word]?.stage||0)>=3).length;const needsPractice=Math.max(0,uniqueReviewed.length-stable);
  const levels=uniqueReviewed.reduce((all,word)=>{const level=learningLevelOf(word);all[level]=(all[level]||0)+1;return all;}, {});
  const levelText=['0级','1级','2级','家长新增','课程词'].filter(level=>levels[level]).map(level=>{
    const words=uniqueReviewed.filter(word=>learningLevelOf(word)===level);
    const stableCount=words.filter(word=>(state[word]?.stage||0)>=3).length;
    return `${level}：掌握 ${stableCount}｜还需复习 ${words.length-stableCount}｜已默写 ${words.length}`;
  }).join('；')||'课程词等级待补充';
  const rate=recentReviewed?Math.max(0,Math.round((1-recentErrors/recentReviewed)*100)):0;
  box.hidden=false;
  content.innerHTML=`<div class="learning-status-grid"><div><b>${uniqueReviewed.length}</b><span>已默写不同词</span></div><div><b>${stable}</b><span>目前掌握</span></div><div><b>${needsPractice}</b><span>还需复习</span></div><div><b>${rate}%</b><span>近 7 次正确率</span></div></div><p class="learning-status-note"><b>说明：</b>目前掌握的词仍会穿插抽查；写错的词会自动增加复习。已保存批改 ${records.length} 天。</p><details class="learning-level-details"><summary>按级别查看</summary><p>${escapeHtml(levelText)}。</p></details>`;
}
function renderCurriculumNotice(){
  const box=$('curriculumNotice');if(!box)return;
  const dates=allMasterPlans().map(x=>x.date).filter(Boolean).sort();const end=dates.at(-1);if(!end)return;
  const left=Math.ceil((new Date(end+'T12:00:00')-new Date(realToday()+'T12:00:00'))/86400000);
  const backupDue=!data.lastBackupAt||Date.now()-new Date(data.lastBackupAt).getTime()>7*86400000;box.textContent=(left<0?`课程总表已在 ${end} 结束：已进入集中巩固期。`:left<=14?`课程将在 ${end} 结束（还剩 ${left} 天）：学完后自动进入集中巩固期。`:`课程总表覆盖至 ${end}。`)+(backupDue?' 已超过 7 天未备份，请导出备份。':'');
}
function errorExportReport(){
  const counts=allErrorCounts(),metas=allMetas(),words=Object.entries(counts).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  const analysis=letterErrorAnalysis();
  const rows=words.map(([word,count],index)=>{const detail=itemFor(word,metas),last=latestErrorDate(word);return '<tr><td>'+ (index+1)+'</td><td>'+escapeHtml(word)+'</td><td>'+escapeHtml(detail.gloss||'')+'</td><td>'+highlightIpa(detail.ipa||'')||'待自动补齐'+'</td><td>'+count+'</td><td>'+escapeHtml(last||'')+'</td></tr>';}).join('');
  const parts=analysis.topSegments?.map(item=>escapeHtml(item.part)+'（'+item.count+'次）').join('、')||'暂无具体字母记录';
  return '<h1>英语拼读错题清单</h1><p>导出日期：'+escapeHtml(realToday())+'。此清单只基于家长已保存的批改结果。</p><p><b>常错字母/组合：</b>'+parts+'</p><table border="1" cellspacing="0" cellpadding="7"><thead><tr><th>序号</th><th>英文</th><th>中文</th><th>音标</th><th>错误次数</th><th>最近错误</th></tr></thead><tbody>'+rows+'</tbody></table>';
}
function exportErrorReport(){const report=errorExportReport();if(!data.records.length){alert('还没有已保存的批改记录，暂时无法导出错题。');return;}downloadDoc('英语拼读错题清单_'+realToday()+'.doc',worksheetHtml('英语拼读错题清单',report));}
function autoBackups(){try{return JSON.parse(localStorage.getItem(AUTO_BACKUP_KEY)||'[]').filter(item=>item&&item.at&&item.payload&&Array.isArray(item.payload.records));}catch{return [];}}
function renderAutoBackups(){
  const box=$('autoBackupContent');if(!box)return;const backups=autoBackups();
  box.innerHTML=backups.length?'<p class="help">自动保留最近 5 次保存。恢复会先自动保存当前数据，再用所选版本覆盖本机记录；云端会在下次同步时更新。</p><div class="backup-list">'+backups.map((item,index)=>'<div class="backup-row"><span><b>'+escapeHtml(syncTimeText(item.at))+'</b><small>学习记录 '+(item.payload.records||[]).length+' 天</small></span><button type="button" class="secondary compact" data-restore-backup="'+index+'">恢复此版本</button></div>').join('')+'</div>':'<p>暂时没有自动备份。完成一次保存后会自动出现。</p>';
  box.querySelectorAll('[data-restore-backup]').forEach(button=>button.onclick=()=>{
    const snapshot=autoBackups()[+button.dataset.restoreBackup];if(!snapshot)return;
    if(!confirm('恢复到 '+syncTimeText(snapshot.at)+' 的版本吗？当前数据会先自动保留一份。'))return;
    saveAutomaticBackup();data=normalizeBackup(snapshot.payload);selectedDate=realToday();save();fill();showSaveToast('已恢复自动备份版本。');
  });
}
let deletedRecord=null;
function renderHistory(){
  const box=$('historyContent'); if(!box)return;
  const records=[...data.records].sort((a,b)=>b.date.localeCompare(a.date));
  box.innerHTML=records.length?records.map(record=>`<div class="history-row"><div><b>${escapeHtml(dateLabel(record.date))}</b><span>新词 ${record.newWords.length} 个｜错词 ${record.errors.length} 个</span><small>${escapeHtml(record.errors.join('')||'本次无错词')}</small></div><div class="history-actions"><button type="button" class="secondary compact" data-edit-record="${record.date}">查看/修改</button><button type="button" class="danger compact" data-delete-record="${record.date}">删除</button></div></div>`).join(''):'<p>还没有可管理学习记录。</p>';
  box.querySelectorAll('[data-edit-record]').forEach(button=>button.onclick=()=>{selectedDate=button.dataset.editRecord;fill();$('entry').scrollIntoView({behavior:'smooth',block:'start'});});
  box.querySelectorAll('[data-delete-record]').forEach(button=>button.onclick=()=>{
    const date=button.dataset.deleteRecord;
    if(!confirm(`确定删除 ${date} 的学习记录吗？除后会重新计算后续复习安排。`))return;
    deletedRecord={record:data.records.find(record=>record.date===date),plan:data.printedPlans[date]};data.records=data.records.filter(record=>record.date!==date);
    delete data.printedPlans[date];rebuildWordState();data.records.forEach(record=>record.nextPlan=buildPlan(plus(record.date,1)).list);
    save();selectedDate=realToday();fill();showActionToast(`${date} 的学习记录已删除。`,'撤销删除',()=>{if(!deletedRecord)return;data.records.push(deletedRecord.record);if(deletedRecord.plan)data.printedPlans[date]=deletedRecord.plan;data.records.sort((a,b)=>a.date.localeCompare(b.date));rebuildWordState();save();fill();deletedRecord=null;});
  });
}
function saveRecord(){
  const {target:date,list:dictationItems}=currentPlan(),master=masterPlanFor(date),nextMaster=nextLearningPlanFor(plus(date,1));
  if(!reviewMode&&!planHealth(date,dictationItems).ok){alert('清单检查未通过，已停止保存，请刷新后核对。');return;}
  // 新词以实际参与的默写清单为准：此前“已背未默”的新词也会在首次默写后进入曲线。
  const newItems=dictationItems.filter(item=>/新词|必默/.test(item.tag||'')),errorItems=parseEntries($('errorWords').value),nextNewItems=nextMaster?.words||[];
  const letterErrors=letterErrorsFromDom();
  const starWords=new Set(dictationItems.filter(x=>x.starMeaning).map(x=>norm(x.word)));
  const meaningErrors=[...new Set([...meaningErrorsFromDom(),...errorItems.map(x=>norm(x.word)).filter(w=>starWords.has(w))])];
  const newWords=newItems.map(x=>x.word),errors=errorItems.map(x=>x.word).filter(w=>!starWords.has(norm(w))),nextNewWords=nextNewItems.map(x=>x.word);
  if(!dictationItems.length&&!newWords.length&&!errors.length){alert('当前没有可保存的默写词，请先确认学习日期。');return}
  // 当天打印过的清单就是当天实默写池；这样扫码勾错或手工录后，所有正确词都会进入下一轮线。
  if(!issuedPlanFor(date))data.printedPlans[date]=cloneItems(dictationItems);
  const reviewedWords=dictationItems.map(x=>norm(x.word));
  const previousGrade=data.records.find(r=>r.date===date);
  const deferredCourseWords=previousGrade?(previousGrade.deferredCourseWords||[]):
    (master?.words||[]).slice(0,5).map(x=>norm(x.word)).filter(w=>!reviewedWords.includes(w));
  data.records=data.records.filter(r=>r.date!==date);
  const record={date,deferredCourseWords,newWords,errors,meaningErrors,letterErrors,nextNewWords,newItems,errorItems,nextNewItems,dictationItems:cloneItems(dictationItems),reviewedWords:reviewedWords.length?reviewedWords:newWords,khan:'',masterFocus:master?.focus||''};
  data.records.push(record);data.records.sort((a,b)=>a.date.localeCompare(b.date));invalidateUncorrectedFuturePlans(date);rebuildWordState();
  // 保存下一次清单；明天录入批改结果后，系统就知道哪些词实际参与过默写。
  record.nextPlan=planForDate(plus(date,1));
  clearDraft();save();render();const next=nextPlan(),health=planHealth(next.target,next.list);if(!health.ok){alert(`已保存今天的错词，但下一次清单校验未通过：缺少 ${health.missing.join('、')||'固定新词'}。请不要使用该清单。`);return;}const nextCard=$('nextPasteCard');if(nextCard){nextCard.open=true;setTimeout(()=>nextCard.scrollIntoView({behavior:'smooth',block:'center'}),80);}const backupDue=!data.lastBackupAt||Date.now()-new Date(data.lastBackupAt).getTime()>7*86400000;const starGain=errors.length===0&&meaningErrors.length===0&&reviewedWords.length?awardStars('grade:'+date,3):0;showCorrectionLoop([...errors,...meaningErrors],letterErrors,date);showActionToast(`已保存 ${date}：错词 ${errors.length} 个${meaningErrors.length?'，意思没记住 '+meaningErrors.length+' 个':''}${starGain?'，全对 ⭐+'+starGain:''}；已生成 ${next.target} 的 ${next.list.length} 个待默写单词，现在可直接复制。`,backupDue?'导出备份':'',backupDue?()=>$('exportData').click():undefined);
}
function saveTest(){data.tests={combo:$('comboScore').value,decode:$('decodeScore').value,magic:$('magicScore').value,syllable:$('syllableScore').value};save();render();}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function highlightEnglish(word){return escapeHtml(word);}
function normalizeIpa(ipa){return String(ipa||'').trim().replace(/[?!]/g,'').replace(/ә/g,'ə').replace(/є/g,'e').replace(/\^/g,'ʌ').replace(/ɹ|ɾ/g,'r').replace(/ʔ/g,'').replace(/ɫ/g,'l').replace(/oʊ/g,'əʊ').replace(/ɛ/g,'e').replace(/ɚ/g,'ə(r)').replace(/ɝ/g,'ɜː(r)').replace(/ɐ/g,'ə').replace(/:/g,'ː').replace(/g/g,'ɡ').replace(/(ɑː|ɔː|ɜː)r(?=[^aeiouəɪʊæɑɒɔʌɜe/]|\/)/g,'$1').replace(/ər(?=\/)/g,'ə(r)').replace(/ɪr(?=\/)/g,'ɪə(r)').replace(/\./g,'').replace(/\s+/g,' ');}
function highlightIpa(ipa){return escapeHtml(normalizeIpa(ipa)).replace(/[iɪeæɑɒɔʊuʌəɜ]/g,letter=>`<em class="vowel-mark">${letter}</em>`);}
// 这里是“拼读词块”，不是机械音节切分：优先保留可对应音素的字母组合；
// 少数不规则或多音节课程词明确写出词块，避免把 Wednesday 一类词误导成逐字读。
const PHONICS_RED_GROUPS=['ture','tion','sion','cian','igh','air','ear','are','ure','tch','dge','sh','ch','th','ph','wh','ck','ng','nk','qu','ai','ay','ee','ea','oa','ow','oo','ou','oi','oy','ar','or','er','ir','ur','aw','au','ew','ue','ui','ie'];
const PHONICS_WORD_OVERRIDES={
  wednesday:{parts:['Wed','nes','day'],hint:'例外词：第一个 d 不发音；整体按音标 /ˈwenzdeɪ/ 读，不逐字拼。'},
  treasure:{parts:['tr','ea','sure'],hint:'ea 在重读音节常读 /iː/，在 treasure、head 这类词读 /e/；sure 结尾弱读 /ʒə(r)/。'},
  dentist:{parts:['den','tist'],hint:'两个闭音节：e、i 均读短元音。'},
  doctor:{parts:['doc','tor'],hint:'第二个音节弱读，o 不按字母名称读。'},
  nurse:{parts:['n','ur','se'],hint:'ur 是 r 控制元音，读 /ɜː/；末尾 e 不单独发音。'},
  pirate:{parts:['pi','rate'],hint:'多音节词：第一个 i 读 /aɪ/；结尾 e 不单独发音，以音标为准。'},
  presentation:{parts:['pre','sen','ta','tion'],hint:'tion 是固定词尾，通常读 /ʃən/；非重读音节可能弱读。'},
  blanket:{parts:['blan','ket'],hint:'bl 是辅音连缀；两个音节均按短元音读。'},
  suddenly:{parts:['sud','den','ly'],hint:'双写 nn 表示前一音节短元音；结尾 ly 单独作词尾。'},
  favourite:{parts:['fav','our','ite'],hint:'多音节词含弱读；以完整音标为准，不按每个元音逐一读。'}
};
function phonicsUnitsHtml(part){const source=String(part||''),lower=source.toLowerCase(),units=[];let index=0;while(index<source.length){const group=PHONICS_RED_GROUPS.find(item=>lower.startsWith(item,index));if(group){units.push('<em class="phonics-red-group">'+escapeHtml(source.slice(index,index+group.length))+'</em>');index+=group.length;continue;}const char=source[index];units.push(escapeHtml(char));index++;}return units.join('');}
function phonicsBlockHtml(part){const source=String(part||''),lower=source.toLowerCase();let index=0,result='';while(index<source.length){const blend=['shr','thr','sch','spl','spr','str','scr','squ','bl','br','cl','cr','dr','fl','fr','gl','gr','pl','pr','sc','sk','sl','sm','sn','sp','st','sw','tr','tw'].find(item=>lower.startsWith(item,index));if(blend){result+='<em class="phonics-blend">'+escapeHtml(source.slice(index,index+blend.length))+'</em>';index+=blend.length;continue;}const group=PHONICS_RED_GROUPS.find(item=>lower.startsWith(item,index));if(group){result+='<em class="phonics-red-group">'+escapeHtml(source.slice(index,index+group.length))+'</em>';index+=group.length;continue;}const char=source[index];result+=escapeHtml(char);index++;}return result;}
function phonicsBreakdownHtml(word){const key=norm(String(word||"")),bank=window.kidData?.chunks;if(bank&&Object.hasOwn(bank,key)){let i=0;return bank[key].map(([letters])=>{const part=String(word).trim().replace(/\s+/g," ").slice(i,i+letters.length);i+=letters.length;return letters==="/"?"&nbsp;":phonicsBlockHtml(part)}).join('').replaceAll('<span class="phonics-separator"> · </span>/<span class="phonics-separator"> · </span>','<span class="phrase-separator"> / </span>')}const normalized=norm(String(word||'')),override=PHONICS_WORD_OVERRIDES[normalized];if(override)return override.parts.map(phonicsBlockHtml).join('');return String(word||'').trim().split(/\s+/).filter(Boolean).map(phonicsUnitsHtml).join(' ')||escapeHtml(word);}
function phonicsRuleHint(word,ipa,fallback=''){const key=norm(String(word||'')),bank=window.kidData?.hints;if(bank&&Object.hasOwn(bank,key))return bank[key];return PHONICS_WORD_OVERRIDES[key]?.hint||(key.includes(' ')?'先分词听，再连起来读。':'先听整词，再跟读。')}
function correctionWords(){return [...document.querySelectorAll('#correctionWords input:checked')].map(x=>norm(x.value));}
function meaningErrorsFromDom(){return [...document.querySelectorAll('#correctionWords [data-meaning-word].is-wrong')].map(x=>norm(x.dataset.meaningWord));}
function draftForDate(date){try{const draft=JSON.parse(localStorage.getItem(DRAFT_KEY)||sessionStorage.getItem(DRAFT_KEY)||'null');return draft?.date===date?draft:null;}catch{return null;}}
function normalizeLetterErrors(value){const result={};if(!value||typeof value!=='object')return result;Object.entries(value).forEach(([word,indices])=>{const clean=[...new Set((Array.isArray(indices)?indices:[]).map(Number).filter(Number.isInteger))];if(clean.length)result[norm(word)]=clean;});return result;}
function letterErrorsFromDom(){const result={};document.querySelectorAll('#correctionWords [data-letter-all]').forEach(all=>{const word=norm(all.dataset.letterAll);if(all.classList.contains('is-wrong')){result[word]=[-1];return;}const indices=[...document.querySelectorAll('#correctionWords [data-letter-word]')].filter(button=>norm(button.dataset.letterWord)===word&&button.classList.contains('is-wrong')).map(button=>+button.dataset.letterIndex).filter(Number.isInteger);if(indices.length)result[word]=[...new Set(indices)];});return result;}
function letterPickerHtml(word,indices,previewOnly){const selected=new Set(indices||[]),all=selected.has(-1),disabled=previewOnly?'disabled':'',chars=[...word];const chips=chars.map((character,index)=>{const space=/\s/.test(character),active=all||selected.has(index);return '<button type="button" class="letter-chip '+(space?'space-chip ':'')+(active?'is-wrong':'')+'" data-letter-word="'+escapeHtml(norm(word))+'" data-letter-index="'+index+'" '+disabled+' aria-pressed="'+active+'">'+(space?'空格':escapeHtml(character))+'</button>';}).join('');return '<div class="letter-picker"><span class="letter-picker-title">点孩子写错、漏写或顺序错误的字母：</span><span class="letter-chips">'+chips+'</span><button type="button" class="letter-all '+(all?'is-wrong':'')+'" data-letter-all="'+escapeHtml(norm(word))+'" '+disabled+'>整词不会</button></div>';}
function setWordLetterSelection(word,indices){const key=norm(word),selected=new Set(indices||[]),allButton=[...document.querySelectorAll('#correctionWords [data-letter-all]')].find(button=>norm(button.dataset.letterAll)===key);if(!allButton)return;const whole=selected.has(-1);allButton.classList.toggle('is-wrong',whole);allButton.setAttribute('aria-pressed',whole);document.querySelectorAll('#correctionWords [data-letter-word]').forEach(button=>{if(norm(button.dataset.letterWord)!==key)return;const on=whole||selected.has(+button.dataset.letterIndex);button.classList.toggle('is-wrong',on);button.setAttribute('aria-pressed',on);});const input=[...document.querySelectorAll('#correctionWords input[data-correction-word]')].find(item=>norm(item.dataset.correctionWord)===key);if(input)input.checked=whole||selected.size>0;}
function correctionDates(){
  const dates=allMasterPlans().map(x=>x.date).filter(Boolean).concat(data.records.map(x=>x.date),Object.keys(HISTORICAL_DICTATION_ITEMS||{}));
  const first=dates.sort()[0]||realToday(),result=[];
  for(let day=first;day<=realToday();day=plus(day,1))result.push(day);
  const tomorrow=plus(realToday(),1),todayCompleted=data.records.some(r=>r.date===realToday()&&!r.seed);
  if(todayCompleted&&planForDate(tomorrow).length)result.push(tomorrow);
  return [...new Set([...result,selectedDate||realToday()])].sort((a,b)=>b.localeCompare(a));
}
function latestErrorDate(word){
  const target=norm(word),recordDate=data.records.filter(r=>(r.errors||[]).some(w=>norm(w)===target)).map(r=>r.date).sort().at(-1)||'';
  const historical=historicalErrors()[target]?.lastDate||'';
  return recordDate>historical?recordDate:historical;
}
// 默写纸双栏按列编号（左栏1-10、右栏11-20，每页20词）；批改严格按纸面编号顺序呈现（1、2、3…），与打印词表逐项对应。
function sortCorrectionItems(items){
  const mode=$('correctionSort')?.value||'original',counts=allErrorCounts();
  if(mode==='errors')return [...items].sort((a,b)=>(counts[norm(b.word)]||0)-(counts[norm(a.word)]||0)||String(a.word).localeCompare(String(b.word)));
  if(mode==='recent')return [...items].sort((a,b)=>latestErrorDate(b.word).localeCompare(latestErrorDate(a.word))||(counts[norm(b.word)]||0)-(counts[norm(a.word)]||0));
  return [...items];
}
function automaticCorrectionStatus(word,date,existing){const key=norm(word),errors=new Set([...(existing?.errors||[]).map(norm),...meaningErrorsOf(existing)]);if(errors.has(key))return 'wrong';const count=allErrorCounts()[key]||0,state=rebuildWordState()[key];if(count>=2||(state?.errors>0&&state.lastReviewed!==date))return 'unfamiliar';return 'known';}
function updateWordErrorState(word,date,existing){const key=norm(word),hasError=!!letterErrorsFromDom()[key]?.length,input=[...document.querySelectorAll('#correctionWords input[data-correction-word]')].find(item=>norm(item.dataset.correctionWord)===key);if(input)input.checked=hasError;const status=hasError?'wrong':automaticCorrectionStatus(key,date,existing),card=input?.closest('.correction-choice');card?.setAttribute('data-status',status);const badge=card?.querySelector('.auto-status');if(badge){badge.className='auto-status auto-status-'+status;badge.textContent={known:'会了',unfamiliar:'不熟',wrong:'错了'}[status];}}
function syncCheckedErrors(){const checked=correctionWords(),{list}=currentPlan(),extras=parseEntries($('errorWords').value).filter(x=>!list.some(y=>norm(y.word)===x.word));$('errorWords').value=[...checked,...extras.map(x=>x.word)].join('\n');saveDraft();}
function renderCorrectionPicker(){
  const {target:date,list:planned}=currentPlan(),master=masterPlanFor(date);$('studyDate').value=date;const picker=$('correctionDatePicker'),previewOnly=date>realToday();
  picker.innerHTML=correctionDates().map(day=>'<option value="'+day+'">'+dateLabel(day)+(day>realToday()?'（明天待默写，仅查看）':(data.records.some(r=>r.date===day&&!r.seed)?'（已批改，可修改）':'（可补批改）'))+'</option>').join('');picker.value=date;
  const baseList=planned.length?planned:(master?.words||[]).map(x=>({...x,tag:'当天新词'})),originalNo=new Map(baseList.map((x,i)=>[norm(x.word),i+1])),list=sortCorrectionItems(baseList),existing=data.records.find(record=>record.date===date),draft=draftForDate(date),savedDetails=normalizeLetterErrors(existing?.letterErrors||draft?.letterErrors),selected=new Set(parseEntries($('errorWords').value).map(x=>x.word));$('correctionDate').textContent=date;
  const counts=allErrorCounts(),metas=allMetas(),meaningSelected=new Set(existing?meaningErrorsOf(existing):(draft?.meaningErrors||[]).map(norm));
  $('correctionWords').innerHTML=list.length?list.map((x,i)=>{
    const detail=itemFor(x.word,metas),ruleHint=phonicsRuleHint(x.word,detail.ipa,detail.phonics),count=counts[norm(x.word)]||0,last=latestErrorDate(x.word),word=norm(x.word);
    if(x.starMeaning){
      const mWrong=meaningSelected.has(word);
      return '<div class="correction-choice star-meaning-choice '+(previewOnly?'preview-only':'')+'" data-status="'+(mWrong?'wrong':'known')+'"><span class="star-meaning-mark" aria-hidden="true">★</span><span>'+(originalNo.get(word)||i+1)+'. <b class="phonics-word">'+phonicsBreakdownHtml(x.word)+'</b> <span class="auto-status auto-status-known">★意思词</span> <button type="button" class="speak-word" data-speak="'+escapeHtml(x.word)+'" aria-label="朗读 '+escapeHtml(x.word)+'">🔊</button><small>'+ipaStatusHtml(x.word,detail.ipa)+' ｜ 中文：'+escapeHtml(window.kidBrief?.(word,detail.gloss)||detail.gloss||'请按教材核对中文')+'</small><small>只写中文意思，不默英文拼写｜'+escapeHtml(x.tag||'')+'</small><button type="button" class="meaning-wrong-button '+(mWrong?'is-wrong':'')+'" data-meaning-word="'+escapeHtml(word)+'" '+(previewOnly?'disabled':'')+' aria-pressed="'+mWrong+'">'+(mWrong?'已标记：意思没记住':'意思没记住')+'</button></span></div>';
    }
    const indices=savedDetails[word]||(selected.has(word)?[-1]:[]),status=indices.length?'wrong':automaticCorrectionStatus(word,date,existing),statusText={known:'会了',unfamiliar:'不熟',wrong:'错了'}[status];
    return '<label class="correction-choice '+(previewOnly?'preview-only':'')+'" data-status="'+status+'"><input data-correction-word="'+escapeHtml(word)+'" type="checkbox" value="'+escapeHtml(x.word)+'" '+(indices.length?'checked':'')+' '+(previewOnly?'disabled':'')+' aria-label="'+escapeHtml(x.word)+' 整词错误"><span>'+(originalNo.get(word)||i+1)+'. <b class="phonics-word">'+phonicsBreakdownHtml(x.word)+'</b> <span class="auto-status auto-status-'+status+'">'+statusText+'</span> <button type="button" class="speak-word" data-speak="'+escapeHtml(x.word)+'" aria-label="朗读 '+escapeHtml(x.word)+'">🔊</button> <button type="button" class="dictionary-detail-button" data-dictionary-detail="'+escapeHtml(x.word)+'">拼读练习</button><small class="phonics-detail">'+escapeHtml(window.kidCue?.(word)||ruleHint)+'</small><small>'+ipaStatusHtml(x.word,detail.ipa)+' ｜ 中文：'+escapeHtml(window.kidBrief?.(word,detail.gloss)||detail.gloss||'请按教材核对中文')+'</small><span class="gradeDefinition" data-grade-word="'+escapeHtml(word)+'"></span><small>'+escapeHtml(x.tag||'')+'｜历史错误 '+count+' 次'+(last?'｜最近 '+last:'')+'</small>'+letterPickerHtml(x.word,indices,previewOnly)+'</span></label>';
  }).join(''):'<p>这一天暂时没有可供批改的默写词。</p>';
  primeMissingGlosses(list);$('saveAndPlan').disabled=previewOnly;if(previewOnly)$('lateCorrectionHint').textContent='正在查看系统生成的明天默写词：仅供预习、朗读和复制，明天默写后再回来批改。';
  document.querySelectorAll('#correctionWords [data-letter-word]').forEach(button=>button.onclick=event=>{event.preventDefault();event.stopPropagation();const word=button.dataset.letterWord,current=letterErrorsFromDom()[norm(word)]||[],next=new Set(current.includes(-1)?[]:current),index=+button.dataset.letterIndex;next.has(index)?next.delete(index):next.add(index);setWordLetterSelection(word,[...next]);updateWordErrorState(word,date,existing);syncCheckedErrors();});
  document.querySelectorAll('#correctionWords [data-letter-all]').forEach(button=>button.onclick=event=>{event.preventDefault();event.stopPropagation();const word=button.dataset.letterAll;setWordLetterSelection(word,button.classList.contains('is-wrong')?[]:[-1]);updateWordErrorState(word,date,existing);syncCheckedErrors();});
  document.querySelectorAll('#correctionWords input:not(:disabled)').forEach(input=>input.onchange=()=>{const word=input.dataset.correctionWord;setWordLetterSelection(word,input.checked?[-1]:[]);updateWordErrorState(word,date,existing);syncCheckedErrors();});
  document.querySelectorAll('#correctionWords [data-meaning-word]:not(:disabled)').forEach(button=>button.onclick=event=>{event.preventDefault();event.stopPropagation();const on=!button.classList.contains('is-wrong');button.classList.toggle('is-wrong',on);button.setAttribute('aria-pressed',on);button.textContent=on?'已标记：意思没记住':'意思没记住';button.closest('.correction-choice')?.setAttribute('data-status',on?'wrong':'known');saveDraft();});
}
async function enrichCustomEntry(entry,addedDate=''){
  const base=itemFor(entry.word,allMetas());
  let gloss=entry.gloss||(!base.gloss.startsWith('请按')?base.gloss:''),ipa=entry.ipa||(!base.ipa.startsWith('请按')?base.ipa:''),pos=base.pos||'';
  const previous=(data.customWords||[]).find(x=>norm(x.word)===norm(entry.word));
  if(previous){
    if(!entry.ipa&&previous.ipa&&!previous.ipa.startsWith('请按'))ipa=previous.ipa;
    if(!entry.gloss&&previous.gloss&&!previous.gloss.startsWith('请按'))gloss=previous.gloss;
  }
  const lex=await window.studyLookup?.(entry.word);
  if(lex){
    gloss=gloss||lex.gloss.split('\n')[0];ipa=ipa||lex.ipa;pos=pos||lex.pos;
  }
  const jobs=[];
  if(!ipa||!pos)jobs.push(fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(entry.word)}`,{signal:AbortSignal.timeout(5000)}).then(r=>r.ok?r.json():null).then(v=>{const x=Array.isArray(v)?v[0]:null;if(x){ipa=ipa||ipaVariantsFromEntries(v).uk||'';pos=pos||x.meanings?.[0]?.partOfSpeech||'';}}).catch(()=>{}));
  if(!gloss)jobs.push(fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q=${encodeURIComponent(entry.word)}`,{signal:AbortSignal.timeout(5000)}).then(r=>r.ok?r.json():null).then(v=>{gloss=v?.[0]?.[0]?.[0]||''}).catch(()=>{}));
  await Promise.all(jobs);
  return {...(lex?{exchange:lex.exchange,frequency:lex.frequency}:{}),word:norm(entry.word),gloss:gloss||'请按教材核对中文',ipa:normalizeIpa(localIpa(entry.word)||ipa)||'请按教材核对音标',pos,addedDate:addedDate||$('studyDate').value||iso(today)};
}
async function addCustomWords(){
  const entries=parseEntries($('customWords').value);if(!entries.length){alert('请先输入至少一个英文单词。');return;}
  const button=$('addCustomWords'),effectiveDate=$('customWordsDate')?.value||plus($('studyDate').value||realToday(),1);button.disabled=true;button.textContent='正在加入…';$('customStatus').textContent='正在添加到 '+effectiveDate+'，并查询中文、音标（最多等待 5 秒）…';
  try{
    let affectedFrom=effectiveDate;
    for(const entry of entries){
      const enriched=await enrichCustomEntry(entry,effectiveDate), old=data.customWords.find(x=>norm(x.word)===enriched.word);
      if(old){
        if(old.addedDate&&old.addedDate<affectedFrom)affectedFrom=old.addedDate;
        Object.assign(old,{...enriched,addedDate:effectiveDate||old.addedDate||enriched.addedDate});
      }else data.customWords.push(enriched);
      syncParentAddedLedger(enriched.word,effectiveDate);
    }
    invalidateUncorrectedPlansFrom(affectedFrom);
    save();$('customWords').value='';render();
    const requested=new Set(entries.map(e=>norm(e.word)));
    const included=new Set(pasteWords(planForDate(effectiveDate)));
    const pending=[...requested].filter(w=>!included.has(w)).length;
    $('customStatus').textContent=`已保存 ${requested.size} 个词。${effectiveDate} 清单含 ${requested.size-pending} 个，另有 ${pending} 个顺延。每天最多 60 个，同词只默一次。`;
  }finally{button.disabled=false;button.textContent='加入并自动补全';}
}
function renderCustomWordsManager(){
  const box=$('customWordsManager');if(!box)return;const words=data.customWords||[];
  box.innerHTML=words.length?'<p class="manager-title">已加入的临时词（可删除或改日期）</p>'+words.map((x,i)=>'<div class="custom-word-row"><b>'+escapeHtml(x.word)+'</b><span>家长新增</span><small>'+escapeHtml(x.gloss||'中文待补充')+' ｜ '+escapeHtml(normalizeIpa(x.ipa)||'音标待补充')+'</small><input type="date" data-custom-date="'+i+'" value="'+escapeHtml(x.addedDate||'')+'"><button type="button" class="danger compact" data-custom-delete="'+i+'">删除</button></div>').join(''):'';
}
function saveCustomWordDate(index){
  const word=data.customWords?.[index],date=$('[data-custom-date="'+index+'"]')?.value;if(!word||!date)return;
  invalidateUncorrectedPlansFrom(word.addedDate<date?word.addedDate:date);
  word.addedDate=date;syncParentAddedLedger(word.word,date);save();fill();showSaveToast('已更新新增词日期，超过 60 个的部分自动顺延。');
}
function publicPageUrl(date,items=[]){
  const packed=(items||[]).map(x=>{const w=norm(typeof x==='string'?x:x.word);return w?w+(x?.starMeaning?'*':''):'';}).filter(Boolean).join('|');
  return `https://mocao3494-lgtm.github.io/english-phonics-review-helper/?date=${encodeURIComponent(date)}&mark=1${packed?`&items=${encodeURIComponent(packed)}`:''}`;
}
function qrImageUrl(url){return `https://api.qrserver.com/v1/create-qr-code/?size=440x440&margin=8&bgcolor=ffffff&color=000000&format=png&data=${encodeURIComponent(url)}`;}

// 打印默写纸：借鉴英语音标APP导出双栏版式适配默写——左右各10词一页20词(60词三页)、按列编号(左栏1-10、右栏11-20)，批改区按纸面编号顺序(1、2、3…)呈现，英文留空四线三格(红基线)书写，行高28.2mm、线距4.4mm书写宽敞，每词外框加粗加深，音标+词性+中文在书写格下方作提示；表头只留日期，四边0.1英寸(2.5mm)表宽205mm。
function dictationSheetHtml(target,list){
  const metas=allMetas();
  const chunks=[];for(let i=0;i<list.length;i+=20)chunks.push(list.slice(i,i+20));
  if(!chunks.length)chunks.push([]);
  const [yy,mm,dd]=target.split('-');const printDate=`${yy}年${+mm}月${+dd}日`;
  const cell=(x,n)=>{if(!x)return '<td class="num"></td><td class="blk"></td>';const d=itemFor(x.word,metas);
    if(x.starMeaning)return `<td class="num star-num">${n}★</td><td class="blk star-blk"><div class="star-word">★ ${escapeHtml(x.word)} <span class="ipa">${escapeHtml(normalizeIpa(d.ipa))}</span> <span class="pos">${escapeHtml(posCn(d.pos))}</span></div><div class="meaning-box" aria-label="中文意思自己写"></div></td>`;
    return `<td class="num">${n}</td><td class="blk"><div class="write"><i></i><i></i><i class="base"></i><i></i></div><div class="cue"><span class="ipa">${escapeHtml(normalizeIpa(d.ipa))}</span> <span class="pos">${escapeHtml(posCn(d.pos))}</span> ${escapeHtml(d.gloss||'')}</div></td>`;};
  const pages=chunks.map((part,pageIndex)=>{
    let rows='';
    for(let r=0;r<10;r++){const li=r,ri=r+10;rows+=`<tr>${cell(part[li],pageIndex*20+li+1)}${cell(part[ri],pageIndex*20+ri+1)}</tr>`;}
    return `<section class="paper"><div class="date">${printDate}</div><table><colgroup><col style="width:5mm"><col style="width:97.5mm"><col style="width:5mm"><col style="width:97.5mm"></colgroup><tbody>${rows}</tbody></table><div class="pageno">${pageIndex+1}</div></section>`;
  }).join('');
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="color-scheme" content="only light"><title>默写纸 ${target}</title><style>@page{size:A4 portrait;margin:0}:root{color-scheme:only light}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;forced-color-adjust:none}html,body{background:#fff!important;color:#000!important}body{margin:0;font-family:'Songti SC','SimSun','Microsoft YaHei',serif;color:#000}.paper{position:relative;background:#fff!important;color:#000!important;width:210mm;height:296.5mm;page-break-after:always;break-after:page;overflow:hidden}.paper:last-child{page-break-after:auto;break-after:auto}.date{position:absolute;left:0;right:0;top:2.5mm;text-align:center;font-size:13pt;line-height:1;color:#0d47a1;font-weight:bold}table{position:absolute;left:2.5mm;top:8.8mm;width:205mm;border-collapse:collapse;table-layout:fixed;background:#fff!important}td{background:#fff!important;color:#000!important;border:2pt solid #0d47a1;padding:0;vertical-align:top}td.num{text-align:center;vertical-align:middle;font-size:11pt;font-weight:bold;color:#0d47a1!important;border-right:1pt solid #1976d2}td.blk{height:28.2mm;border-left:1pt solid #1976d2}.write{position:relative;height:18.4mm;background:#fff!important}.write i{position:absolute;left:10.75mm;width:76mm;border-top:1.1pt solid #1976d2}.write i:nth-child(1){top:3mm}.write i:nth-child(2){top:7.4mm}.write i.base{top:11.8mm;border-top:2pt solid #e53935}.write i:nth-child(4){top:16.2mm}.cue{padding:.2mm .5mm 0;text-align:center;font-size:13.5pt;line-height:4.8mm}.cue .ipa{font-size:14pt;color:#0d47a1;font-weight:bold}.cue .pos{color:#333}.star-blk{background:#fff8e6!important}.star-word{height:11mm;display:flex;align-items:center;justify-content:center;gap:3mm;font-size:19pt;font-weight:bold;color:#0d47a1}.star-word .ipa{font-size:14pt}.star-word .pos{font-size:12pt;color:#333;font-weight:normal}.meaning-box{height:13.5mm;margin:0 10.75mm;border:1.6pt dashed #e8930c;border-radius:2mm;background:#fff!important}.pageno{position:absolute;left:0;right:0;bottom:1.2mm;text-align:center;font-size:9pt}@media screen{body{background:#ddd!important}.paper{background:#fff!important;margin:6mm auto;box-shadow:0 2px 12px rgba(0,0,0,.4)}}@media print{html,body,.paper,table,td{background:#fff!important;color:#000!important}}</style></head><body>${pages}</body></html>`;
}
function printDictationSheet(){
  const plan=currentPlan(),target=plan.target;
  const list=freezeIssuedPlan(target,plan.list,'print')||plan.list;
  if(!list.length){alert('今天没有默写词（休息日或清单未生成），不用打印。');return;}
  save();
  const win=window.open('','_blank');
  if(!win){alert('浏览器拦了新页面，请允许弹出窗口后再点打印。');return;}
  win.document.write(dictationSheetHtml(target,list));win.document.close();win.focus();
  setTimeout(()=>win.print(),600);
}
function exportWorksheet(){
  const next=nextPlan(),target=next.target;
  const list=freezeIssuedPlan(target,next.list,'export')||next.list;
  if(!list.length){alert('请先保存一“今天录入”，再导出作业。');return;}
  save();
  const metas=allMetas();
  const correctionUrl=publicPageUrl(target,list);
  const chunks=[]; for(let i=0;i<list.length;i+=16)chunks.push(list.slice(i,i+16));
  const pad=(arr,n)=>[...arr,...Array(Math.max(0,n-arr.length)).fill(null)];
  const pages=chunks.map((part,pageIndex)=>{
    const rows=pad(part,16).map((x,i)=>x?(()=>{const d=itemFor(x.word,metas);if(x.starMeaning)return `<tr><td>${pageIndex*16+i+1}★</td><td><b>★ ${escapeHtml(x.word)}</b></td><td>${escapeHtml(normalizeIpa(d.ipa))}</td><td>${escapeHtml(posCn(d.pos))}</td><td style="border:2pt dashed #e8930c"></td></tr>`;return `<tr><td>${pageIndex*16+i+1}</td><td class="write"><div class="lines"><i></i><i></i><i class="base"></i><i></i></div></td><td>${escapeHtml(normalizeIpa(d.ipa))}</td><td>${escapeHtml(posCn(d.pos))}</td><td>${escapeHtml(d.gloss)}</td></tr>`})():`<tr><td>${pageIndex*16+i+1}</td><td class="write"><div class="lines"><i></i><i></i><i class="base"></i><i></i></div></td><td></td><td></td><td></td></tr>`).join('');
    const qr=pageIndex===0?`<div class="qr"><img src="${qrImageUrl(correctionUrl)}" alt="扫码批改二维码"><small>写完扫码<br>勾选错词并保存</small></div>`:'';
    return `<section class="paper"><header><div class="badge">ABC<br><small>拼读默写</small></div><div class="paper-title">英语默写</div><div class="fields"><div>时________　得分________</div><div>班________　姓名________</div></div>${qr}</header><p class="tip">请根据“音标 / 文”写出英文；完成后，口头圈其中的字母组合和音素。</p><table><thead><tr><th>序号</th><th>英文</th><th>音标</th><th>词性</th><th>中文</th></tr></thead><tbody>${rows}</tbody></table><footer>日期：${target}　　第 ${pageIndex+1} / ${chunks.length} 页${pageIndex===0?`　扫码地址：${escapeHtml(correctionUrl)}`:''}</footer></section>`;
  }).join('');
  const html=`<!doctype html><html><head><meta charset="utf-8"><meta name="color-scheme" content="only light"><title>英语默写作业</title><style>@page{size:A4 portrait;margin:10mm}:root{color-scheme:only light}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;forced-color-adjust:none}html,body,.paper,table,th,td{background:#fff!important;color:#111!important}body{font-family:'Microsoft YaHei','PingFang SC',sans-serif;color:#111;margin:0;font-size:12.5pt}.paper{min-height:277mm;page-break-after:always;break-after:page}.paper:last-child{page-break-after:auto;break-after:auto}header{height:25mm;display:grid;grid-template-columns:30mm 1fr 62mm 28mm;align-items:center}.badge{width:23mm;height:23mm;border:1.4px solid #222;border-radius:50%;text-align:center;padding-top:4mm;font:bold 12pt Arial;line-height:1.1}.badge small{font:6.5pt 'Microsoft YaHei'}.paper-title{text-align:center;font-size:19pt;font-weight:bold;letter-spacing:2px}.fields{font-size:10.5pt;line-height:1.9}.qr{text-align:center;font-size:6.5pt;line-height:1.15}.qr img{width:23mm;height:23mm;display:block;margin:auto;background:#fff!important;image-rendering:pixelated}.tip{margin:1.5mm 0 2mm;font-size:9.5pt}table{border-collapse:collapse;width:100%;table-layout:fixed}th,td{border:2pt solid #0d47a1;text-align:center;vertical-align:middle;padding:1.5mm 1mm;height:12.5mm}th{font-weight:bold;height:9.5mm;background:#fff}th:nth-child(1),td:nth-child(1){width:7%}th:nth-child(2),td:nth-child(2){width:31%}th:nth-child(3),td:nth-child(3){width:25%}th:nth-child(4),td:nth-child(4){width:10%}th:nth-child(5),td:nth-child(5){width:27%}.write{background:#fff!important}.lines{position:relative;height:10.8mm}.lines i{position:absolute;left:4mm;right:4mm;border-top:1.1pt solid #1976d2}.lines i:nth-child(1){top:2.2mm}.lines i:nth-child(2){top:5mm}.lines i.base{top:7.8mm;border-top:2pt solid #e53935}.lines i:nth-child(4){top:10.6mm}footer{text-align:center;font-size:7.5pt;margin-top:2mm;color:#444}</style></head><body>${pages}</body></html>`;
  const blob=new Blob(['\ufeff',html],{type:'application/msword;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`英语默写作业_${target}.doc`;a.click();URL.revokeObjectURL(a.href);
}
function currentDailyPrintRecord(){const {target,list}=currentPlan();return currentDailyRecord(target,list);}
function exportDailyWorksheet(){const record=currentDailyPrintRecord();downloadDoc(`英语拼读每日总表_${record.date}.doc`,worksheetHtml(`英语拼每日总表｜${dateLabel(record.date)}`,dailyCardMarkup(record)));}
function printDailyWorksheet(){const record=currentDailyPrintRecord();openPrint(`英语拼读每日总表｜${dateLabel(record.date)}`,dailyCardMarkup(record));}
// MDX 只存于当前浏览器的 IndexedDB；不写入学习记录，也不上传任何词典内容。
let localDictionarySession=null, savedDictionaryMeta=null, localDictionaryPriming=false;
const LOCAL_DICTIONARY_DB='phonics-local-dictionary-v2',LOCAL_DICTIONARY_STORE='files',LOCAL_DICTIONARY_KEY='primary';
function openLocalDictionaryDb(){return new Promise((resolve,reject)=>{const request=indexedDB.open(LOCAL_DICTIONARY_DB,1);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(LOCAL_DICTIONARY_STORE))request.result.createObjectStore(LOCAL_DICTIONARY_STORE);};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||new Error('浏览器词典库不可用'));});}
async function readSavedDictionary(){if(!('indexedDB' in window))return null;const db=await openLocalDictionaryDb();return new Promise((resolve,reject)=>{const tx=db.transaction(LOCAL_DICTIONARY_STORE,'readonly'),request=tx.objectStore(LOCAL_DICTIONARY_STORE).get(LOCAL_DICTIONARY_KEY);request.onsuccess=()=>{db.close();resolve(request.result||null);};request.onerror=()=>{db.close();reject(request.error);};});}
async function saveDictionaryCopy(file){const db=await openLocalDictionaryDb(),record={name:file.name,blob:file.slice(0,file.size,file.type||'application/octet-stream'),size:file.size,savedAt:new Date().toISOString()};return new Promise((resolve,reject)=>{const tx=db.transaction(LOCAL_DICTIONARY_STORE,'readwrite');tx.objectStore(LOCAL_DICTIONARY_STORE).put(record,LOCAL_DICTIONARY_KEY);tx.oncomplete=()=>{db.close();resolve(record);};tx.onerror=()=>{db.close();reject(tx.error);};});}
async function deleteSavedDictionary(){const db=await openLocalDictionaryDb();return new Promise((resolve,reject)=>{const tx=db.transaction(LOCAL_DICTIONARY_STORE,'readwrite');tx.objectStore(LOCAL_DICTIONARY_STORE).delete(LOCAL_DICTIONARY_KEY);tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>{db.close();reject(tx.error);};});}
function showSavedDictionaryButtons(){const forget=$('forgetSavedDictionary');if(forget)forget.hidden=!savedDictionaryMeta;}
function dictionaryPlainText(value){
  const raw=String(value||'').replace(/`\d+`/g,'').replace(/<br\s*\/?\s*>/gi,'\n');
  const doc=new DOMParser().parseFromString(raw,'text/html');
  return String(doc.body?.textContent||doc.documentElement?.textContent||raw).replace(/\u00a0/g,' ').replace(/\n\s*\n\s*\n+/g,'\n\n').trim();
}
async function readMdictHeader(file){
  const sizeBuffer=await file.slice(0,4).arrayBuffer();
  const headerSize=new DataView(sizeBuffer).getUint32(0);
  if(!headerSize||headerSize>2*1024*1024)throw new Error('这不是可识别的 MDX 词典文件。');
  const headerBuffer=await file.slice(4,4+headerSize).arrayBuffer();
  return new TextDecoder('utf-16le').decode(headerBuffer).replace(/\0/g,'');
}
function renderDictionaryQuick(query){
  const box=$('dictionaryQuickResult');if(!box)return;
  const detail=itemFor(query,allMetas());
  const hasDetail=norm(detail.word||'')===norm(query)&&!!(detail.gloss||detail.ipa||detail.phonics);
  if(!hasDetail){box.hidden=true;box.innerHTML='';return;}
  box.hidden=false;
  box.innerHTML='<div class="dictionary-result-title"><b>课程速查：'+escapeHtml(detail.word)+'</b><span class="dictionary-result-source">本工具课程资料</span></div><p><b>音标：</b>'+highlightIpa(detail.ipa)||'完整音标正在补全'+'　<b>中文：</b>'+escapeHtml(detail.gloss||'请按教材核对')+'</p><p class="help"><b>拼读提示：</b>'+escapeHtml(detail.phonics||'请按教材核对')+'</p>';
}
function setLocalDictionaryStatus(text,isError=false){const box=$('localDictionaryStatus');if(!box)return;box.textContent=text;box.style.color=isError?'#a64029':'';}
async function chooseLocalDictionary(file,{persist=true,searchAfterLoad=true}={}){
  if(!file)return;
  if(!/\.mdx$/i.test(file.name||'')){setLocalDictionaryStatus('请选择扩展名为 .mdx 的词典文件。',true);return;}
  if(!window.PhonicsLocalMdict?.load){
    try{await window.PhonicsLocalMdictReady;}catch{setLocalDictionaryStatus('本机词典组件未能加载，请检查网络后刷新重试。',true);return;}
  }
  const choose=$('localDictionaryFile');choose.disabled=true;setLocalDictionaryStatus('正在本机读取“'+file.name+'”…大词典首次加载需要几秒钟。');
  try{
    const header=await readMdictHeader(file);
    const encrypted=(header.match(/\bEncrypted\s*=\s*"([^"]*)"/i)||[])[1]||'';
    if(!['','0','no','false'].includes(String(encrypted).trim().toLowerCase()))throw new Error('该词典带有访问保护。请继续在原词典软件中使用；本工具不会绕过保护。');
    const resources=await window.PhonicsLocalMdict.load([file]);
    const lookup=await resources.mdx;
    if(typeof lookup!=='function')throw new Error('未能读取这本 MDX 的查询目录。');
    const title=(header.match(/\bTitle\s*=\s*"([^"]*)"/i)||[])[1]||file.name;
    localDictionarySession={fileName:file.name,title:dictionaryPlainText(title),lookup};
    if(persist){savedDictionaryMeta=await saveDictionaryCopy(file);showSavedDictionaryButtons();navigator.storage?.persist?.().catch(()=>{});}
    $('clearLocalDictionary').hidden=false;
    setLocalDictionaryStatus('已在本机词典库加载：'+file.name+'。'+(savedDictionaryMeta?'下次同一浏览器可直接查询。':'本次可直接查询。'));
    const query=$('dictionaryQuery').value.trim();if(searchAfterLoad&&query)await searchDictionary(query);
  }catch(err){
    localDictionarySession=null;$('clearLocalDictionary').hidden=true;
    setLocalDictionaryStatus('未加载：'+(err?.message||'该文件暂不兼容。'),true);
  }finally{choose.disabled=false;choose.value='';}
}
async function restoreSavedDictionary(){
  try{savedDictionaryMeta=await readSavedDictionary();showSavedDictionaryButtons();if(savedDictionaryMeta){setLocalDictionaryStatus('常用词典已保存：'+savedDictionaryMeta.name+'。默写词缺少信息时会自动补齐。');queueMicrotask(()=>primeLocalDictionaryDetails(currentPlan().list||[]));}}
  catch{setLocalDictionaryStatus('浏览器未允许本机词典库保存；仍可临时选择 MDX 查询。',true);}
}
async function ensureLocalDictionaryLoaded(){
  if(localDictionarySession)return true;
  if(!savedDictionaryMeta)try{savedDictionaryMeta=await readSavedDictionary();showSavedDictionaryButtons();}catch{}
  if(!savedDictionaryMeta)return false;
  const file=new File([savedDictionaryMeta.blob],savedDictionaryMeta.name,{type:'application/octet-stream',lastModified:new Date(savedDictionaryMeta.savedAt||Date.now()).getTime()});
  await chooseLocalDictionary(file,{persist:false,searchAfterLoad:false});
  return !!localDictionarySession;
}
async function searchDictionary(input){
  const query=norm(input||$('dictionaryQuery').value||'');if(!query)return;
  $('dictionaryQuery').value=query;renderDictionaryQuick(query);
  const box=$('dictionaryLocalResult');
  if(!localDictionarySession&&!(await ensureLocalDictionaryLoaded())){box.hidden=false;box.innerHTML='<p class="help">如需查更完整的释义、词性或搭配，请先选择本机未加密的“21 世纪英汉汉英双向词典 .mdx”。课程速查结果已显示在上方。</p>';return;}
  box.hidden=false;box.innerHTML='<p class="help">正在本机查询“'+escapeHtml(query)+'”…</p>';
  try{
    const hits=await localDictionarySession.lookup({phrase:query,max:12});
    const list=(Array.isArray(hits)?hits:[]).map(String).filter(Boolean);
    if(!list.length){box.innerHTML='<p class="help">“'+escapeHtml(query)+'”在 '+escapeHtml(localDictionarySession.fileName)+' 中没有找到。可换一个词形或短语中的单词查询。</p>';return;}
    const selected=list.find(word=>norm(word)===query);
    if(!selected){
      if(query.includes(' ')){
        const parts=[...new Set(query.split(' ').filter(Boolean))];
        const partResults=[];
        for(const part of parts){const partHits=await localDictionarySession.lookup({phrase:part,max:8});const exact=(partHits||[]).map(String).find(word=>norm(word)===part);if(exact){const partDefinitions=await localDictionarySession.lookup(exact);partResults.push('<p><b>'+escapeHtml(exact)+'</b></p><div class="dictionary-definition">'+escapeHtml((Array.isArray(partDefinitions)?partDefinitions:[]).map(dictionaryPlainText).filter(Boolean).join('\n\n').slice(0,1800)||'没有可显示的文字释义。')+'</div>');}}
        box.innerHTML='<div class="dictionary-result-title"><b>未找到完整短语“'+escapeHtml(query)+'”</b><span class="dictionary-result-source">已按词拆开查询</span></div>'+(partResults.join('')||'<p class="help">可点击下方相近候选，或分别查询短语中的单词。</p>')+'<div class="dictionary-candidates">'+list.slice(0,10).map(word=>'<button type="button" data-dictionary-term="'+escapeHtml(word)+'">'+escapeHtml(word)+'</button>').join('')+'</div>';
        return;
      }
      box.innerHTML='<div class="dictionary-result-title"><b>没有完全匹配“'+escapeHtml(query)+'”</b><span class="dictionary-result-source">相近候选</span></div><p class="help">请点击下面的候选词查看释义。</p><div class="dictionary-candidates">'+list.slice(0,10).map(word=>'<button type="button" data-dictionary-term="'+escapeHtml(word)+'">'+escapeHtml(word)+'</button>').join('')+'</div>';
      return;
    }
    const definitions=await localDictionarySession.lookup(selected);
    const text=(Array.isArray(definitions)?definitions:[]).map(dictionaryPlainText).filter(Boolean).join('\n\n').slice(0,5000)||'该条目没有可显示的文字释义。';
    const compact=compactDictionaryInfo(selected,text);data.dictionaryDetails[norm(selected)]={...(data.dictionaryDetails[norm(selected)]||{}),...compact};save();
    box.innerHTML='<div class="dictionary-result-title"><b>本机词典：'+escapeHtml(selected)+'</b><span class="dictionary-result-source">'+escapeHtml(localDictionarySession.title||'21 世纪词典')+'</span></div><div class="dictionary-definition"></div><div class="dictionary-candidates">'+list.slice(0,10).map(word=>'<button type="button" data-dictionary-term="'+escapeHtml(word)+'">'+escapeHtml(word)+'</button>').join('')+'</div>';
    box.querySelector('.dictionary-definition').textContent=text;
  }catch(err){box.innerHTML='<p class="help" style="color:#a64029">查询失败：'+escapeHtml(err?.message||'这本词典暂不兼容当前浏览器。')+'</p>';}
}
async function primeLocalDictionaryDetails(items){
  if(localDictionaryPriming||!items?.length||!await ensureLocalDictionaryLoaded())return;
  const missing=[...new Set(items.map(x=>norm(typeof x==='string'?x:x.word)).filter(Boolean))].filter(word=>{const info=itemFor(word),checked=data.dictionaryDetails?.[word]?.checkedAt;return !checked&&(!looksLikeFullIpa(info.ipa)||!info.pos||String(info.gloss||'').startsWith('请按'));}).slice(0,12);
  if(!missing.length)return;localDictionaryPriming=true;let changed=false;
  try{for(const word of missing){const hits=await localDictionarySession.lookup({phrase:word,max:6});const selected=(hits||[]).map(String).find(x=>norm(x)===word);if(!selected)continue;const definitions=await localDictionarySession.lookup(selected);const text=(definitions||[]).map(dictionaryPlainText).filter(Boolean).join('\n\n');if(!text)continue;data.dictionaryDetails[word]={...(data.dictionaryDetails[word]||{}),...compactDictionaryInfo(word,text)};changed=true;}if(changed){save();render();}}
  catch(err){console.warn('本机词典补齐失败：',err);}finally{localDictionaryPriming=false;}
}
async function fetchOnlineDictionaryEntries(term){try{const response=await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(term),{signal:AbortSignal.timeout(5500)});return response.ok?response.json():[];}catch{return [];}}
function onlineDefinitionsHtml(entries){const rows=(entries||[]).flatMap(entry=>(entry.meanings||[]).flatMap(meaning=>(meaning.definitions||[]).slice(0,2).map(definition=>({pos:meaning.partOfSpeech||'',text:definition.definition||'',example:definition.example||''})))).slice(0,6);return rows.length?'<ol class="online-definition-list">'+rows.map(row=>'<li>'+(row.pos?'<b>'+escapeHtml(row.pos)+'</b> ':'')+escapeHtml(row.text)+(row.example?'<small>'+escapeHtml(row.example)+'</small>':'')+'</li>').join('')+'</ol>':'<p class="help">线上词典没有可显示的详细释义。</p>';}
async function showDictionaryDetail(term){
  const word=norm(term),dialog=$('dictionaryDetailDialog'),box=$('dictionaryDetailContent');if(!word||!dialog||!box)return;
  dialog.dataset.term=word;
  dialog.scrollTop=0;
  $('dictionaryDetailTitle').textContent='拼读练习';
  box.replaceChildren();
  window.inlineDictionary?.(word);
  if(!dialog.open)dialog.showModal();
}
function clearLocalDictionary(){localDictionarySession=null;$('clearLocalDictionary').hidden=true;$('dictionaryLocalResult').hidden=true;$('dictionaryLocalResult').innerHTML='';setLocalDictionaryStatus(savedDictionaryMeta?'已暂时卸载。常用词典仍保存在本机，下次查询会自动加载。':'已暂时卸载本机词典。');}
async function forgetSavedDictionary(){if(!confirm('确定删除浏览器里的常用词典副本吗？只会删除本机浏览器副本，电脑“词典库”原文件不会受影响。'))return;try{await deleteSavedDictionary();savedDictionaryMeta=null;localDictionarySession=null;showSavedDictionaryButtons();$('clearLocalDictionary').hidden=true;setLocalDictionaryStatus('已删除本机词典副本。需要时可重新选择 MDX。');}catch{setLocalDictionaryStatus('删除本机词典副本失败，请重试。',true);}}
function fill(){
  data.customWords=Array.isArray(data.customWords)?data.customWords:[];
  cleanOversizeUnreviewedPlans();
  data.profile=data.profile&&typeof data.profile==='object'?data.profile:{childName:''};data.ruleExceptions=Array.isArray(data.ruleExceptions)?data.ruleExceptions:[];$('ruleExceptions').value=data.ruleExceptions.join('\n');
  $('childName').value=data.profile.childName||'';
  seedKnownErrors();
  // 普通口始终使用设备当天；只有二维的 mark=1 才允许打开历史日期。
  const now=reviewMode&&queryDate?queryDate:(selectedDate||realToday()); selectedDate=now; $('studyDate').value=now;const customDate=$('customWordsDate');if(customDate&&!customDate.value)customDate.value=plus(now,1);const postponeSource=$('postponeSourceDate'),postponeActual=$('postponeActualDate');if(postponeSource&&!postponeSource.value)postponeSource.value=now;if(postponeActual&&!postponeActual.value)postponeActual.value=now;
  const existing=data.records.find(r=>r.date===now);
  if(existing){$('errorWords').value=formatItems(existing.errorItems?.length?existing.errorItems:existing.errors);}
  else {const draft=(()=>{try{return JSON.parse(localStorage.getItem(DRAFT_KEY)||sessionStorage.getItem(DRAFT_KEY)||'null')}catch{return null}})();$('errorWords').value=draft?.date===now?draft.errors||'':'';}
  fillMasterPlan();
  const t=data.tests||{};$('comboScore').value=t.combo||'';$('decodeScore').value=t.decode||'';$('magicScore').value=t.magic||'';$('syllableScore').value=t.syllable||'';updateMasterPlanHint();render();
  if(reviewMode)setTimeout(()=>$('correctionBox').scrollIntoView({behavior:'smooth',block:'start'}),250);
}
$('saveAndPlan').onclick=saveRecord;$('saveTest').onclick=saveTest;
$('fillMasterPlan').onclick=fillMasterPlan;$('postponeStudyDay').onclick=postponeStudyDay;
$('studyDate').onchange=()=>{
  if(reviewMode){$('studyDate').value=queryDate;return;}
  selectedDate=$('studyDate').value||realToday();fill();
};
$('correctionDatePicker').onchange=()=>{if(reviewMode){$('correctionDatePicker').value=queryDate;return;}selectedDate=$('correctionDatePicker').value||realToday();fill();};
$('correctionSort').onchange=()=>renderCorrectionPicker();
$('returnToday').onclick=()=>{if(reviewMode)return;selectedDate=realToday();fill();};
$('errorWords').onchange=()=>{saveDraft();renderCorrectionPicker();};
$('addCustomWords').onclick=addCustomWords;$('quickImportPlan').onclick=()=>$('importPlan').click();document.addEventListener('click',e=>{const del=e.target.closest('[data-custom-delete]');if(del){const i=+del.dataset.customDelete;if(confirm('确定删除这个家长新增词吗？')){const word=data.customWords[i]?.word;data.customWords.splice(i,1);removeParentAddedLedger(word);save();fill();}}});document.addEventListener('change',e=>{if(e.target.matches('[data-custom-date]'))saveCustomWordDate(+e.target.dataset.customDate);});document.addEventListener('click',e=>{const saveBtn=e.target.closest('[data-course-save]'),deleteBtn=e.target.closest('[data-course-delete]');if(saveBtn)applyCourseEdit(+saveBtn.dataset.courseSave);if(deleteBtn){const i=+deleteBtn.dataset.courseDelete;if(confirm('确定删除这一天家长新增的课程吗？')){data.curriculumPlan.splice(i,1);invalidateUncorrectedFuturePlans(realToday());save();fill();showSaveToast('已删除该日期的新增课程。');}}});
$('childName').onchange=()=>{data.profile={...(data.profile||{}),childName:$('childName').value.trim()};save();};$('ruleExceptions').onchange=()=>{data.ruleExceptions=parseLines($('ruleExceptions').value);save();render();};document.addEventListener('click',e=>{const button=e.target.closest('[data-speak]');if(button)speakWord(button.dataset.speak);});
$('copyPasteWords').onclick=copyPasteWords;const printSheetBtn=$('printDictationSheet');if(printSheetBtn)printSheetBtn.onclick=printDictationSheet;$('copyNextPasteWords').onclick=copyNextPasteWords;
document.addEventListener('change',e=>{if(e.target.matches('[data-day-preference]'))saveDayPreference(e.target.dataset.dayPreference,e.target.dataset.dayField,e.target.checked);});
$('selectAllErrors').onclick=()=>{document.querySelectorAll('#correctionWords [data-letter-all]').forEach(button=>{setWordLetterSelection(button.dataset.letterAll,[-1]);updateWordErrorState(button.dataset.letterAll,currentPlan().target,data.records.find(r=>r.date===currentPlan().target));});syncCheckedErrors();};
$('clearAllErrors').onclick=()=>{document.querySelectorAll('#correctionWords [data-letter-all]').forEach(button=>{setWordLetterSelection(button.dataset.letterAll,[]);updateWordErrorState(button.dataset.letterAll,currentPlan().target,data.records.find(r=>r.date===currentPlan().target));});syncCheckedErrors();};
$('exportWeeklyReport').onclick=()=>{const weekly=weeklyReport();downloadDoc(`英语拼读周报_${iso(new Date())}.doc`,worksheetHtml('英语读周报',weekly.html));};
$('exportErrorReport').onclick=exportErrorReport;
$('exportData').onclick=()=>{data.lastBackupAt=new Date().toISOString();save();const backup={...data,backupVersion:3,appName:'英语拼读复习助手',exportedAt:data.lastBackupAt};const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}));a.download=`英语拼读巩固备份_${childName()||'未命名'}_${iso(today)}.json`;a.click();URL.revokeObjectURL(a.href)};
async function enrichCurriculumPlans(plans){
  const result=[];for(const day of plans){const words=[];for(const raw of day.words||[]){const entry=typeof raw==='string'?{word:raw}:raw;const enriched=await enrichCustomEntry({word:entry.word,gloss:entry.gloss||entry.cn||'',ipa:entry.ipa||''});words.push({...entry,word:enriched.word,cn:entry.cn||entry.gloss||enriched.gloss,gloss:entry.gloss||entry.cn||enriched.gloss,ipa:entry.ipa||enriched.ipa,source:'parent'});}result.push({...day,words,source:'parent'});}return result;
}
function renderCurriculumManager(){
  const box=$('coursePlanManager');if(!box)return;const plans=data.curriculumPlan||[];
  if(!plans.length){box.innerHTML='<p class="help">尚未新增课程计划。上传后会在这里显示，可修改或删除。</p>';return;}
  box.innerHTML='<p class="manager-title">已新增课程（可修改）</p>'+plans.map((day,i)=>'<details class="course-plan-day"><summary>'+escapeHtml(dateLabel(day.date))+' · 家长新增 '+(day.words||[]).length+' 个词</summary><div class="course-editor"><label>学习日期<input data-course-date="'+i+'" type="date" value="'+escapeHtml(day.date)+'"></label>'+(day.words||[]).map((word,j)=>'<div class="course-word-edit"><b>'+escapeHtml(word.word)+'</b><span>家长新增</span><input data-course-cn="'+i+'-'+j+'" value="'+escapeHtml(word.cn||word.gloss||'')+'" placeholder="中文解释"><input data-course-ipa="'+i+'-'+j+'" value="'+escapeHtml(normalizeIpa(word.ipa))+'" placeholder="音标"></div>').join('')+'<div class="actions"><button type="button" class="secondary" data-course-save="'+i+'">保存本日修改</button><button type="button" class="danger" data-course-delete="'+i+'">删除这一天</button></div></div></details>').join('');
}
async function applyCourseEdit(index){
  const day=data.curriculumPlan?.[index];if(!day)return;const date=$('[data-course-date="'+index+'"]').value;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return alert('请填写正确日期。');
  if(data.curriculumPlan.some((x,i)=>i!==index&&x.date===date))return alert('这个日期已有新增课程，请先修改或删除原来的日期。');
  day.date=date;day.words=(day.words||[]).map((word,j)=>({...word,cn:$('[data-course-cn="'+index+'-'+j+'"]').value.trim()||word.cn||word.gloss||'请按教材核对中文',gloss:$('[data-course-cn="'+index+'-'+j+'"]').value.trim()||word.gloss||word.cn||'请按教材核对中文',ipa:$('[data-course-ipa="'+index+'-'+j+'"]').value.trim()||word.ipa||'请按教材核对音标',source:'parent'}));
  invalidateUncorrectedFuturePlans(realToday());save();fill();showSaveToast('已更新家长新增课程，并重新计算未批改的后续清单。');
}
let pendingCourseImport=null;
function parseCourseUpload(text){
  const source=String(text||'').trim();let plans;
  if(source.startsWith('[')||source.startsWith('{')){const raw=JSON.parse(source);plans=Array.isArray(raw)?raw:raw.days;}
  else{
    const lines=source.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
    if(lines.some(line=>/^\d{4}-\d{2}-\d{2}\s*[|｜]/.test(line))){
      plans=lines.map(line=>{const parts=line.split(/[|｜]/);if(parts.length<2)throw new Error('TXT 每行需写：日期 | 单词1, 单词2');return {date:parts.shift().trim(),words:parts.join('|').split(/[，,、]/).map(word=>word.trim()).filter(Boolean).map(word=>({word})),focus:'请按课程内容学习'};});
    }else{
      // 无日期词表：自动接在现有课程结束次日，按每天5个顺延排期。
      const allWords=lines.flatMap(line=>line.split(/[，,、\s]+/)).map(word=>word.trim()).filter(Boolean);
      if(!allWords.length)throw new Error('词表为空');
      const existingDates=allMasterPlans().map(day=>day.date).filter(Boolean).sort();
      let cursor=existingDates.length?plus(existingDates.at(-1),1):realToday();
      plans=[];
      for(let i=0;i<allWords.length;i+=5){
        plans.push({date:cursor,words:allWords.slice(i,i+5).map(word=>({word})),focus:'请按课程内容学习'});
        cursor=plus(cursor,1);
      }
    }
  }
  const dates=new Set();if(!Array.isArray(plans)||!plans.length||plans.some(day=>!/^\d{4}-\d{2}-\d{2}$/.test(day.date||'')||!Array.isArray(day.words)||!day.words.length||dates.has(day.date)||(dates.add(day.date),false)))throw new Error('日期不能重复，且每一天至少有一个单词');
  return plans;
}
function showCourseImportPreview(plans){
  const incoming=new Set(plans.map(p=>p.date));
  const combined=[...plans.map(p=>({...p,incoming:true})),...(data.curriculumPlan||[]).filter(p=>!incoming.has(p.date)),...shiftedMasterPlans()];
  const preview=allMasterPlans(combined.sort((a,b)=>a.date.localeCompare(b.date))).filter(p=>p.incoming);
  pendingCourseImport=plans;const box=$('coursePlanManager'),existing=new Set((data.curriculumPlan||[]).map(day=>day.date));
  box.innerHTML='<div class="course-import-preview"><h3>上传前预览</h3><p>按每天最多 5 个词，预计安排 '+preview.length+' 天；<b>同日期会更新，其他已上传日期会保留。</b></p>'+preview.map(day=>'<p><b>'+escapeHtml(dateLabel(day.date))+'</b> · '+(existing.has(day.originalDate)?'更新':'新增')+'：'+day.words.map(word=>escapeHtml(typeof word==='string'?word:word.word)).join('、')+'</p>').join('')+'<div class="actions"><button type="button" class="secondary" id="confirmCourseImport">确认导入</button><button type="button" class="secondary" id="cancelCourseImport">取消</button></div></div>';
  $('confirmCourseImport').onclick=commitCourseImport;$('cancelCourseImport').onclick=()=>{pendingCourseImport=null;renderCurriculumManager();};
}
async function commitCourseImport(){
  const plans=pendingCourseImport;if(!plans)return;const button=$('confirmCourseImport');button.disabled=true;button.textContent='正在导入…';
  try{const incoming=await enrichCurriculumPlans(plans),incomingDates=new Set(incoming.map(day=>day.date));data.curriculumPlan=[...(data.curriculumPlan||[]).filter(day=>!incomingDates.has(day.date)),...incoming].sort((a,b)=>a.date.localeCompare(b.date));pendingCourseImport=null;invalidateUncorrectedFuturePlans(realToday());save();fill();showSaveToast('已导入 '+incoming.length+' 天课程；同日期已更新，其他日期已保留。');}
  catch(err){alert('课程计划导入失败：'+(err.message||'格式不正确'));button.disabled=false;button.textContent='确认导入';}
}
$('importPlan').onchange=e=>{const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{try{showCourseImportPreview(parseCourseUpload(String(reader.result||'')));}catch(err){alert('课程计划导入失败：'+(err.message||'格式不正确'));}finally{e.target.value='';}};reader.readAsText(file)};
$('importData').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const imported=normalizeBackup(JSON.parse(r.result));data=imported;save();selectedDate=realToday();fill();alert(`导入成功：已恢复 ${data.records.length} 天学习记录。`);}catch(err){alert(`导入失败${err.message||'备份文件格式不正确'}。原有数据未修改。`);}finally{e.target.value='';}};r.readAsText(f)};
$('resetData').onclick=()=>{if(confirm('确定清空本手机的全部记录吗？此操作不能恢复；如有需要请先导出备份。')){data={records:[],tests:{},customWords:[],printedPlans:{},wordState:{},historicalSeedVersion:'2026-11-11-real-sheet-v5',correctionSyncVersion:CORRECTION_SYNC_VERSION};save();selectedDate=realToday();fill();alert('本机学习记录已清空。');}};
$('refreshApp').onclick=()=>location.reload();
let advancedShown=false;let simpleMode=localStorage.getItem('phonics-simple-mode')!=='0';document.body.classList.toggle('simple-mode',simpleMode);$('simpleMode').textContent=simpleMode?'退出今日简洁模式':'切换为今日简洁模式';$('simpleMode').onclick=()=>{simpleMode=!simpleMode;localStorage.setItem('phonics-simple-mode',simpleMode?'1':'0');document.body.classList.toggle('simple-mode',simpleMode);$('simpleMode').textContent=simpleMode?'退出今日简洁模式':'切换为今日简洁模式';};
$('toggleAdvanced').onclick=()=>{advancedShown=!advancedShown;document.querySelectorAll('.advanced-card').forEach(x=>x.classList.toggle('shown',advancedShown));$('toggleAdvanced').textContent=advancedShown?'收起更多功能':'显示更多功能（规则卡、备份）';};
$('closeDictionaryDetail').onclick=()=>$('dictionaryDetailDialog')?.close?.();
$('dictionaryDetailDialog').onclick=e=>{if(e.target===$('dictionaryDetailDialog'))$('dictionaryDetailDialog').close?.();};
// 新旧离线缓存短暂混用时，旧页面可能还没有汇总弹窗；此时跳过绑定，不能影响整页学习流程。
$('openLearningSummary')?.addEventListener('click',()=>{renderLearningSummary();const dialog=$('learningSummaryDialog');if(dialog?.showModal)dialog.showModal();else dialog?.setAttribute('open','');});
$('closeLearningSummary')?.addEventListener('click',()=>{const dialog=$('learningSummaryDialog');if(typeof dialog?.close==='function')dialog.close();else dialog?.removeAttribute('open');});
$('learningSummaryDialog')?.addEventListener('click',e=>{if(e.target===$('learningSummaryDialog')){const dialog=$('learningSummaryDialog');if(typeof dialog?.close==='function')dialog.close();else dialog?.removeAttribute('open');}});
document.addEventListener('click',e=>{const close=e.target.closest('[data-close-learning-summary]');if(close){const dialog=$('learningSummaryDialog');if(typeof dialog?.close==='function')dialog.close();else dialog?.removeAttribute('open');}});
document.addEventListener('click',e=>{const detail=e.target.closest('[data-dictionary-detail]');if(detail){e.preventDefault();e.stopPropagation();showDictionaryDetail(detail.dataset.dictionaryDetail);}});
if('serviceWorker' in navigator){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(err=>console.warn('Service Worker 注册失败：',err)));
}

// ===== 216：星星真计数 + 错字母音素提示 + 备份防丢条 =====
function starState(){
  if(!data.stars||typeof data.stars!=='object'||Array.isArray(data.stars))data.stars={total:0,ledger:{}};
  if(!Number.isFinite(data.stars.total))data.stars.total=0;
  if(!data.stars.ledger||typeof data.stars.ledger!=='object'||Array.isArray(data.stars.ledger))data.stars.ledger={};
  return data.stars;
}
function starLedgerHas(key){return Object.hasOwn(starState().ledger,key);}
function updateStarBadge(pop){
  const badge=$('starBadge');if(!badge)return;
  badge.textContent='⭐ '+starState().total;
  if(pop){badge.classList.remove('pop');void badge.offsetWidth;badge.classList.add('pop');}
}
function awardStars(key,count){
  const stars=starState();
  if(Object.hasOwn(stars.ledger,key))return 0;
  stars.ledger[key]=count;stars.total+=count;
  save();updateStarBadge(true);
  return count;
}
const ARP_TO_IPA={iy:'iː',ih:'ɪ',eh:'e',ae:'æ',ah:'ʌ',ao:'ɔː',ow:'əʊ',aw:'aʊ',ay:'aɪ',oy:'ɔɪ',uw:'uː',uh:'ʊ',ax:'ə',ey:'eɪ',jh:'dʒ',ch:'tʃ',sh:'ʃ',zh:'ʒ',th:'θ',dh:'ð',ng:'ŋ',y:'j',g:'ɡ'};
function chunkSoundIpa(letters,sound,wordEnd){
  return String(sound||'').trim().split(/\s+/).filter(Boolean).map(token=>{
    if(token==='aa')return /r$/.test(String(sound).trim())?'ɑː':'ɒ';
    if(token==='er')return wordEnd?'ə(r)':'ɜː';
    if(token==='r'&&/\b(aa|ao)\b/.test(String(sound)))return '(r)';
    return ARP_TO_IPA[token]||token;
  }).join('');
}
// 错字母音素提示：定位错字母所在的字母组合，给出该组合在本词的发音（48音标英式）。
function wrongPhonemeHint(word,indices){
  const key=norm(String(word||'')),chunks=window.kidData?.chunks?.[key];
  const idx=(indices||[]).filter(i=>Number.isInteger(i)&&i>=0);
  if(!chunks){
    const rule=phonicsRuleHint(word,'');
    return idx.length?'错的字母是 <b>'+escapeHtml(idx.map(i=>String(word)[i]).filter(Boolean).join('、'))+'</b>。'+escapeHtml(rule):'';
  }
  const slices=chunkIpaSlices(key);
  let pos=0;const spans=chunks.map(([letters,sound],ci)=>{const start=pos;pos+=letters==='/'?1:letters.length;return {letters,sound,start,end:pos,slice:slices?slices[ci]:null};});
  const hit=idx.length?spans.filter(sp=>sp.letters!=='/'&&idx.some(i=>i>=sp.start&&i<sp.end)):spans.filter(sp=>sp.letters!=='/');
  const seen=new Set(),parts=[];
  hit.forEach(sp=>{
    const ipa=sp.slice!==null?sp.slice:chunkSoundIpa(sp.letters,sp.sound,sp.end>=key.length);
    const label=ipa?sp.letters+' 发 /'+ipa+'/':sp.letters+' 不单独发音';
    if(!seen.has(label)){seen.add(label);parts.push(ipa?'<b>'+escapeHtml(sp.letters)+'</b> 发 /'+escapeHtml(ipa)+'/':'<b>'+escapeHtml(sp.letters)+'</b> 不单独发音');}
  });
  return parts.length?parts.join('，')+'，记住这个组合再写。':'';
}
function renderBackupBar(){
  const bar=$('backupBar');if(!bar)return;
  const backups=autoBackups(),days=(data.records||[]).length;
  const lastSave=data.localSavedAt?syncTimeText(data.localSavedAt):'';
  const backupDue=days>0&&(!data.lastBackupAt||Date.now()-new Date(data.lastBackupAt).getTime()>7*86400000);
  const recoverable=!days&&backups.some(b=>(b.payload.records||[]).length);
  bar.classList.toggle('warn',!!(recoverable||backupDue));
  let text;
  if(recoverable){
    const best=backups.find(b=>(b.payload.records||[]).length);
    text='⚠️ 本机批改记录是空的，但自动备份里有 '+(best.payload.records||[]).length+' 天记录（'+syncTimeText(best.at)+'）。点“恢复自动备份”找回；如果换了浏览器/链接，请用原来那个打开。';
  }else if(days){
    text='🛡️ 已保存批改 '+days+' 天'+(lastSave?'，最近保存 '+lastSave:'')+'；本机自动保留 '+backups.length+' 份备份。'+(backupDue?'已超过 7 天没导出备份，建议导出一份存到微信/WPS。':'');
  }else{
    text='🛡️ 批改保存后会自动留备份；换手机前记得导出备份再导入。';
  }
  bar.innerHTML='<span class="bb-text">'+escapeHtml(text)+'</span>'+
    (recoverable?'<button type="button" class="primary compact" id="bbRestore">恢复自动备份</button>':'')+
    '<button type="button" class="secondary compact" id="bbExport">导出备份</button>'+
    '<button type="button" class="secondary compact" id="bbImport">导入备份</button>'+
    (backups.length&&!recoverable?'<button type="button" class="secondary compact" id="bbAll">查看自动备份</button>':'');
  $('bbExport').onclick=()=>$('exportData').click();
  $('bbImport').onclick=()=>$('importData').click();
  const restore=$('bbRestore');
  if(restore)restore.onclick=()=>{
    const best=autoBackups().find(b=>(b.payload.records||[]).length);if(!best)return;
    if(!confirm('恢复 '+syncTimeText(best.at)+' 的自动备份（'+(best.payload.records||[]).length+' 天记录）吗？'))return;
    saveAutomaticBackup();data=normalizeBackup(best.payload);selectedDate=realToday();save();fill();renderLatestWrong();showSaveToast('已恢复自动备份，批改记录回来了。');
  };
  const all=$('bbAll');
  if(all)all.onclick=()=>{
    if(!advancedShown)$('toggleAdvanced').click();
    $('autoBackups')?.scrollIntoView({behavior:'smooth',block:'start'});
  };
}
const _render216=render;
render=function(){_render216();updateStarBadge();renderBackupBar();};
const _save216=save;
save=function(){_save216();renderBackupBar();};
starState();updateStarBadge();renderBackupBar();
if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});

try{fill();renderLatestWrong();setupCloudSync();}catch(err){
  console.error(err);
$('studyDate').value=reviewMode&&queryDate?queryDate:realToday();
  fillMasterPlan();
  renderCorrectionPicker();
  
}
