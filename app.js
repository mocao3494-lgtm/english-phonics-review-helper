Warning: truncated output (original token count: 40175)
Total output lines: 1414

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
const CUSTOM_DATE_FIX_VERSION='2026-11-20-material-words-preserve-plan-v5';
if(data.customDateFixVersion!==CUSTOM_DATE_FIX_VERSION){
  const mistaken=new Set(['wood','fabric','paper','plastic','metal']);
  data.customWords=data.customWords.filter(x=>!(x?.addedDate==='2026-11-19'&&mistaken.has(norm(x.word||'')))).map(x=>mistaken.has(norm(x?.word||''))?{...x,addedDate:'2026-11-20'}:x);
  if(Array.isArray(data.curriculumPlan))data.curriculumPlan=data.curri…39175 tokens truncated…；如有需要请先导出备份。')){data={records:[],tests:{},customWords:[],printedPlans:{},wordState:{},historicalSeedVersion:'2026-11-11-real-sheet-v5',correctionSyncVersion:CORRECTION_SYNC_VERSION};save();selectedDate=realToday();fill();alert('本机学习记录已清空。');}};
$('refreshApp').onclick=()=>location.reload();
let advancedShown=false;let simpleMode=localStorage.getItem('phonics-simple-mode')!=='0';document.body.classList.toggle('simple-mode',simpleMode);$('simpleMode').textContent=simpleMode?'退出今日简洁模式':'切换为今日简洁模式';$('simpleMode').onclick=()=>{simpleMode=!simpleMode;localStorage.setItem('phonics-simple-mode',simpleMode?'1':'0');document.body.classList.toggle('simple-mode',simpleMode);$('simpleMode').textContent=simpleMode?'退出今日简洁模式':'切换为今日简洁模式';};
$('toggleAdvanced').onclick=()=>{advancedShown=!advancedShown;document.querySelectorAll('.advanced-card').forEach(x=>x.classList.toggle('shown',advancedShown));$('toggleAdvanced').textContent=advancedShown?'收起更多功能':'显示更多功能（规则卡、可汗记录、备份）';};
$('localDictionaryFile').onchange=e=>chooseLocalDictionary(e.target.files?.[0]);
$('searchDictionary').onclick=()=>searchDictionary($('dictionaryQuery').value);
$('dictionaryQuery').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();searchDictionary(e.currentTarget.value);}};
$('clearLocalDictionary').onclick=clearLocalDictionary;
document.addEventListener('click',e=>{const button=e.target.closest('[data-dictionary-term]');if(button)searchDictionary(button.dataset.dictionaryTerm);});
if('serviceWorker' in navigator){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(err=>console.warn('Service Worker 注册失败：',err)));
}
try{fill();setupCloudSync();}catch(err){
  console.error(err);
$('studyDate').value=reviewMode&&queryDate?queryDate:realToday();
  fillMasterPlan();
  renderCorrectionPicker();
  
}


