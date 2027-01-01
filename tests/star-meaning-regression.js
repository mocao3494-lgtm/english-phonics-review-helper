const assert=require('node:assert/strict');
const fs=require('node:fs');
const app=fs.readFileSync(__dirname+'/../app.js','utf8');

function slice(startMarker,endMarker){
  const a=app.indexOf(startMarker),b=app.indexOf(endMarker,a);
  assert(a>=0&&b>a,'missing block '+startMarker);
  return app.slice(a,b);
}
const starBlock=slice('const CURVE=[1,3,7,14,30];','// 家长已确认的历史批改结果');
const buildBlock=slice('function buildPlan(targetDate){','function weakness(){');
const sheetBlock=slice('function dictationSheetHtml(target,list){','function printDictationSheet(){');
const backupBlock=slice('function normalizeBackup(candidate){','function parseEntries');

function makeEnv(records,extra={}){
  const prelude=`
    const norm=s=>String(s).trim().toLowerCase().replace(/\\s+/g,' ');
    const plus=(date,days)=>{const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+days);return d.toISOString().slice(0,10)};
    const daysBetween=(from,to)=>Math.round((new Date(to+'T12:00:00')-new Date(from+'T12:00:00'))/86400000);
    const cloneItems=items=>(items||[]).map(x=>typeof x==='string'?{word:x}:{...x});
    const reviewedWordsFromRecord=r=>[...new Set([...(r.reviewedWords||[]),...(r.newWords||[])].map(norm))];
    const DAILY_DICTATION_LIMIT=60;
    const dayPreference=()=>({learn:true,dictate:true});
    const baseDictationItems=(date,items)=>cloneItems(FIXED);
    const reviewCapacity=()=>45;
    const masterPlanFor=()=>null;
    const courseFollowups=()=>new Set();
    const stableShuffle=list=>list;
    const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const normalizeIpa=s=>String(s||'');
    const posCn=p=>p==='n.'?'n.名词':p||'';
    const allMetas=()=>[];
    const itemFor=word=>({word,ipa:word==='pepper'?'/ˈpepə(r)/':'/ˈbrɒkəli/',pos:'n.',gloss:word==='pepper'?'辣椒':'西兰花'});
    let data={records:RECORDS,starMeaningSchedule:EXTRA_SCHEDULE};
  `;
  const fn=new Function('RECORDS','FIXED','EXTRA_SCHEDULE',
    prelude+starBlock+buildBlock+sheetBlock+backupBlock+
    `\nreturn {applyStarMeaning,rebuildWordState,meaningDueWords,scheduledStarCandidates,buildPlan,dictationSheetHtml,normalizeBackup,STAR_MEANING_SCHEDULE,setData:d=>{data=d}};`);
  return fn(records,extra.fixed||[],extra.schedule||{});
}
const starred=list=>list.filter(x=>x.starMeaning).map(x=>x.word);

// 排期映射：只含进默写纸的课程词，书页边词不进
{
  const env=makeEnv([]);
  assert.deepEqual(env.STAR_MEANING_SCHEDULE['2027-01-04'],['pepper','broccoli']);
  assert.deepEqual(env.STAR_MEANING_SCHEDULE['2027-01-06'],['waiter','sauce']);
  assert.deepEqual(env.STAR_MEANING_SCHEDULE['2027-01-02'],[]);
  const all=Object.values(env.STAR_MEANING_SCHEDULE).flat();
  for(const w of ['parent','wall','cook','aunt','chest','curly'])assert(!all.includes(w),w+' must not enter dictation sheet');
}

// 重复合并：星词已在清单里只加标志、只出现一次；不在清单不硬塞；封顶2个
{
  const env=makeEnv([]);
  const list=env.applyStarMeaning('2027-01-04',[
    {word:'different'},{word:'pepper',tag:'今日新词·必默'},{word:'pepper'},{word:'broccoli'},{word:'cotton'}]);
  assert.equal(list.filter(x=>x.word==='pepper').length,1,'duplicate star word must merge into one entry');
  assert.deepEqual(starred(list),['pepper','broccoli']);
  assert.equal(list.length,4);
  const absent=env.applyStarMeaning('2027-01-04',[{word:'different'},{word:'cotton'}]);
  assert.equal(absent.length,2,'scheduled star not in list must not be inserted');
  assert.deepEqual(starred(absent),[]);
}

// 意思错降级次日带星回来；写对按曲线推进；到期意思词优先占星位、排期星词排队
{
  const records=[{date:'2027-01-04',reviewedWords:['pepper','broccoli'],errors:[],meaningErrors:['pepper'],
    dictationItems:[{word:'pepper',starMeaning:true},{word:'broccoli',starMeaning:true}]}];
  const env=makeEnv(records);
  const state=env.rebuildWordState('2027-01-05');
  assert.equal(state.pepper.nextDue,'2027-01-05');
  assert.equal(state.pepper.meaningDue,'2027-01-05');
  assert.equal(state.broccoli.meaningDue,'2027-01-05','correct star advances to next curve date');
  const list=env.applyStarMeaning('2027-01-05',[{word:'coffee'},{word:'pepper'},{word:'broccoli'}],state);
  assert.deepEqual(starred(list).sort(),['broccoli','pepper'],'due meaning words take both star slots, coffee queues');
  // 次日两词写对：stage 推进，meaningDue 到 +3 天
  records.push({date:'2027-01-05',reviewedWords:['pepper','broccoli'],errors:[],meaningErrors:[],
    dictationItems:[{word:'pepper',starMeaning:true},{word:'broccoli',starMeaning:true}]});
  const env2=makeEnv(records);
  const state2=env2.rebuildWordState('2027-01-06');
  assert.equal(state2.pepper.stage,1); // 错后降到0，写对升1
  assert.equal(state2.broccoli.stage,2);
  assert.equal(state2.broccoli.meaningDue,'2027-01-08');
  assert.deepEqual(env2.scheduledStarCandidates('2027-01-06'),['onion','coffee','waiter','sauce'],'queued scheduled stars wait in order');
}

// buildPlan：到期意思词必须进清单带星，超过2个顺延不进清单；已在固定清单不重复
{
  const mk=w=>({date:'2027-01-04',reviewedWords:[w],errors:[],meaningErrors:[w],dictationItems:[{word:w,starMeaning:true}]});
  const env=makeEnv([mk('alpha'),mk('beta'),mk('gamma')],{fixed:[{word:'alpha',tag:'今日新词·必默'},{word:'delta'}]});
  const {list}=env.buildPlan('2027-01-05');
  assert.equal(list.filter(x=>x.word==='alpha').length,1,'forced meaning word already fixed: merge, no duplicate');
  assert.deepEqual(starred(list).sort(),['alpha','beta']);
  assert(!list.some(x=>x.word==='gamma'),'third due meaning word deferred, not bursting');
}

// 打印：星词印英文+音标、中文留空虚线框；没星照旧印中文+四线
{
  const env=makeEnv([]);
  const html=env.dictationSheetHtml('2027-01-04',[{word:'pepper',starMeaning:true},{word:'broccoli'}]);
  assert.match(html,/★ pepper/);
  assert.match(html,/ˈpepə\(r\)/);
  assert.match(html,/meaning-box/);
  assert(!html.includes('辣椒'),'star gloss must be blank for child to write');
  assert(html.includes('西兰花'),'normal word gloss printed as before');
  assert.match(html,/class="write"/,'normal word keeps four-line grid');
  assert.match(html,/width:76mm/,'76mm whole line unchanged');
}

// 旧数据兼容：无 meaningErrors 的旧备份可导入，星标标志与排期表保留
{
  const env=makeEnv([]);
  const old=env.normalizeBackup({records:[{date:'2026-12-28',errors:['phrase'],reviewedWords:['phrase'],
    dictationItems:[{word:'phrase',starMeaning:true}]}],starMeaningSchedule:{'2027-01-09':['trip']}});
  assert.deepEqual(old.records[0].meaningErrors,[]);
  assert.equal(old.records[0].dictationItems[0].starMeaning,true);
  assert.deepEqual(old.starMeaningSchedule,{'2027-01-09':['trip']});
  assert.equal(old.records[0].errors[0],'phrase','old records preserved');
}

// 静态接线：批改按钮、保存分流、打印/批改同序冻结不变
assert.match(app,/data-meaning-word/);
assert.match(app,/意思没记住/);
assert.match(app,/meaningErrorsFromDom\(\)/);
assert.match(app,/filter\(w=>!starWords\.has\(norm\(w\)\)\)/,'star words not judged on spelling');
assert.match(app,/freezeIssuedPlan\(target,plan\.list,'print'\)/);
assert(app.includes(`x?.starMeaning?'*':''`),'QR pack carries star flag');
console.log('star-meaning regression passed: schedule, dedupe-merge, cap2, meaning curve, forced inclusion, print blank gloss, old backup');
