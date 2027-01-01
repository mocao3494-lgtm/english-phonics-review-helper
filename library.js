(()=>{
'use strict'
const resources=[
 [
  "Alphablocks",
  "自然拼读",
  "启蒙",
  "观察字母组合，跟读合成的单词。",
  "部分免费",
  "https://www.learningblocks.tv/alphablocks",
  "4–7"
 ],
 [
  "WOW English",
  "英语启蒙",
  "启蒙",
  "跟着 Steve 和 Maggie 模仿动作与问答。",
  "部分课程收费",
  "https://www.wowenglish.com/",
  "3–8"
 ],
 [
  "牛津树 · Oxford Reading Tree",
  "分级阅读",
  "初级",
  "了解各级别的阅读要求。找电子书请选 Oxford Owl。",
  "分级指南免费",
  "https://home.oxfordowl.co.uk/reading/reading-schemes-oxford-levels/oxford-reading-tree-levels/",
  "4–11"
 ],
 [
  "RAZ · Raz-Kids",
  "分级阅读",
  "初级",
  "按阅读级别选书、听读和做小测。",
  "订阅或学校账号",
  "https://www.raz-kids.com/",
  "5–12"
 ],
 [
  "Bluey · 布鲁伊",
  "英语动画",
  "初级",
  "选一段家庭对话，分角色复述。",
  "部分免费，受地区限制",
  "https://www.bluey.tv/watch/",
  "4–9"
 ],
 [
  "Peppa Pig · 小猪佩奇",
  "英语动画",
  "启蒙",
  "在 YouTube 官方频道选短片，模仿生活用语。",
  "免费内容，可能有广告",
  "https://www.youtube.com/@PeppaPigOfficial",
  "3–7"
 ],
 [
  "BBC Learning English",
  "听力训练",
  "进阶",
  "家长先选简短话题，听两遍再总结。",
  "免费内容，访问受地区影响",
  "https://www.bbc.co.uk/learningenglish/",
  "10+"
 ],
 [
  "British Council LearnEnglish Kids",
  "儿童英语",
  "初级",
  "按主题找故事、游戏和听说练习。",
  "免费内容",
  "https://learnenglishkids.britishcouncil.org/",
  "5–12"
 ],
 [
  "Super Simple Songs",
  "英语启蒙",
  "启蒙",
  "跟着动作唱一遍，再挑一句模仿。",
  "部分免费",
  "https://supersimple.com/super-simple-songs/",
  "3–7"
 ],
 [
  "British Council · Songs",
  "儿童英语",
  "启蒙",
  "听一首童谣，跟唱重复出现的句子。",
  "免费内容",
  "https://learnenglishkids.britishcouncil.org/listen-watch/songs",
  "4–9"
 ],
 [
  "Starfall",
  "自然拼读",
  "启蒙",
  "从字母发音开始，试着拼读短元音单词。",
  "部分免费",
  "https://www.starfall.com/h/",
  "4–8"
 ],
 [
  "British Council · Word games",
  "儿童英语",
  "初级",
  "选一个熟悉的生活主题，边听边做图词配对。",
  "免费内容",
  "https://learnenglishkids.britishcouncil.org/grammar-vocabulary/word-games",
  "6–11"
 ],
 [
  "Oxford Owl",
  "分级阅读",
  "初级",
  "注册家长账号后按级别找免费电子书，部分牛津树绘本可读。",
  "免费书架需注册",
  "https://www.oxfordowl.co.uk/for-home/find-a-book/library-page/",
  "3–11"
 ],
 [
  "Unite for Literacy",
  "分级阅读",
  "启蒙",
  "借助图片和旁白读短句，找出反复出现的词。",
  "免费内容",
  "https://www.uniteforliteracy.com/",
  "4–8"
 ],
 [
  "Storyline Online",
  "分级阅读",
  "初级",
  "观看绘本朗读，暂停并猜猜下一页发生什么。",
  "免费内容",
  "https://www.storylineonline.net/",
  "5–11"
 ],
 [
  "National Geographic Kids · 国家地理儿童版",
  "科普拓展",
  "进阶",
  "选择喜欢的动物，读完用英语说出两个特点。",
  "部分免费",
  "https://kids.nationalgeographic.com/",
  "7–12"
 ],
 [
  "ESL Lab · Easy",
  "听力训练",
  "进阶",
  "家长先挑选合适的日常对话，听完完成小测。",
  "免费内容",
  "https://www.esl-lab.com/easy/",
  "10+"
 ]
]

const cache=new Map(),loading=new Map()
window.lexPart=(id,rows)=>{
  if(!loading.has(id))return
  cache.set(id,rows)
  if(cache.size>8)cache.delete(cache.keys().next().value)
  loading.get(id)(rows)
}
async function lookup(word){
  const key=norm(word)
  let id=0
  for(const c of key)id=(31*id+c.charCodeAt(0))&511
  if(!cache.has(id)&&!loading.has(id)){
    let done
    const promise=new Promise(resolve=>done=resolve)
    const s=document.createElement('script')
    const timer=setTimeout(()=>finish(null),6000)
    function finish(rows){
      clearTimeout(timer);s.remove();loading.delete(id);done(rows)
    }
    loading.set(id,Object.assign(finish,{promise}))
    s.onerror=()=>finish(null);s.src='./lex/'+id+'.js';document.head.append(s)
  }
  const rows=cache.get(id)||await loading.get(id).promise
  if(!rows)return null
  const match=rows.find(r=>r[0]===key)||rows.find(r=>norm(r[0])===key)
  if(!match)return false
  const [name,phonetic,cn,en,pos,exchange,frequency]=match
  return {name,ipa:localIpa(key)||'',
    gloss:cn.replaceAll('\\n','\n'),definition:en.replaceAll('\\n','\n'),
    pos:pos||cn.match(/^[a-z]{1,5}\./)?.[0]||'',exchange,frequency:Number(frequency)>0?frequency:''}
}
window.studyLookup=lookup
const d=document.createElement('dialog'),e=escapeHtml
d.id='studyLibrary';d.setAttribute('aria-label','英语学习工具')
document.body.append(d)
d.innerHTML='<div class="libTop"><button>生词本</button><button aria-label="关闭">关闭</button></div><div class="libPage"></div><div role="status"></div>'
const page=d.children[1],notice=d.lastElementChild
const buttons=[...d.querySelectorAll('button')]
let generation=0,download=false,progress=''
const list=k=>Array.isArray(data[k])?data[k].filter(v=>typeof v==='string'):[]
function toggle(k,v){
  const items=list(k)
  data[k]=items.includes(v)?items.filter(x=>x!==v):[v,...items]
  try{save()}catch{data[k]=items;notice.textContent='保存失败，请检查设备空间。';return false}
  return true
}
function openTab(i,term=''){
  generation++;notice.textContent='';page.replaceChildren()
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  if(!d.open)d.showModal()
  if(i===0)dictionary(term)
  if(i===1)book()
  if(i===2)catalog()
  d.scrollTop=0
}
document.querySelectorAll('#studyTools button').forEach(b=>b.onclick=()=>openTab(1));buttons[0].onclick=()=>openTab(1)

document.getElementById('gradeOffline').onclick=()=>{
  openTab(0)
  page.querySelector('details').open=true
  page.querySelector('input').blur()
  page.querySelector('details').scrollIntoView({block:'nearest'})
}
buttons[1].onclick=()=>d.close();
document.getElementById('detailToBook').onclick=()=>{
  const detail=document.getElementById('dictionaryDetailDialog')
  detail.close();openTab(0,detail.dataset.term)
}

let speaking=null
function stopReading(){
  if(!speaking)return
  speaking.removeAttribute('aria-pressed')
  speaking=null
  window.speechSynthesis?.cancel()
  activePronunciationAudio?.pause?.()
}
document.addEventListener('click',ev=>{
  const btn=ev.target.closest('.readLine')
  if(!btn){if(speaking)stopReading();return}
  ev.preventDefault()
  const same=btn===speaking
  stopReading()
  if(same)return
  const text=btn.dataset.line,lang=btn.dataset.lang,rate=Number(btn.dataset.rate)||.82
  if(lang==='en-GB'&&window.gbAudioKey?.(text)){speakWord(text,rate<.7?.72:1);return}
  activePronunciationAudio?.pause?.()
  speaking=btn;btn.setAttribute('aria-pressed','true')
  const done=()=>{if(speaking===btn){speaking=null;btn.removeAttribute('aria-pressed')}}
  const sentenceLike=/[.!?。！？]$/.test(text.trim())
  const fallback=()=>{
    if(speaking!==btn)return
    // 有道接口只认单词/短语，整句返回500，不能拿它兜底例句
    if(sentenceLike){showActionToast('这句暂时读不出来，请检查网络和手机媒体音量后重试。');done();return}
    const url='https://dict.youdao.com/dictvoice?audio='+encodeURIComponent(text)+'&le='+(lang==='zh-CN'?'zh':'en')+'&type=1'
    if(!playPronunciationAudio(url,text,done,1,done)){done();return}
  }
  const tts=()=>{
    if(speaking!==btn)return
    let started=false
    const fail=()=>{if(!started)fallback()}
    try{
      const synth=window.speechSynthesis
      synth.cancel();synth.resume()
      const u=new SpeechSynthesisUtterance(text)
      u.lang=lang;u.rate=rate;if(lang==='en-GB'){const v=preferredEnglishVoice();if(v)u.voice=v}
      u.onstart=()=>{started=true};u.onend=done;u.onerror=fail
      synth.speak(u)
      // 无对应声音包时部分浏览器不报错也不出声，超时改走兜底
      setTimeout(fail,1200)
    }catch{fallback()}
  }
  // 例句（英文+中文译文）优先播预生成音频，不依赖系统语音
  if(sentenceLike&&window.sentenceAudio){
    window.sentenceAudio(text,lang).then(data=>{
      if(speaking!==btn)return
      if(data)playPronunciationAudio('data:audio/mpeg;base64,'+data,text,tts,1,done)
      else tts()
    }).catch(tts)
    return
  }
  tts()
},true)
document.addEventListener('close',stopReading,true)



window.kidBrief=brief;window.kidCue=focusLine;
const {phones,examples}=window.kidData
const ipaMap={aa:'ɒ',ae:'æ',ah:'ʌ',ax:'ə',ao:'ɔː',aw:'aʊ',ay:'aɪ',ch:'tʃ',dh:'ð',eh:'e',er:'ə(r)',ey:'eɪ',ih:'ɪ',iy:'iː',jh:'dʒ',ng:'ŋ',ow:'əʊ',oy:'ɔɪ',sh:'ʃ',th:'θ',uh:'ʊ',uw:'uː',zh:'ʒ',g:'ɡ',y:'j'}
function soundCodesIpa(codes,stressed=false){return codes.map((c,i)=>{if(c==='aa'&&codes[i+1]==='r')return 'ɑː';if(c==='ao'&&codes[i+1]==='r')return 'ɔː';if(c==='r'&&['aa','ao'].includes(codes[i-1]))return '(r)';if(c==='er')return stressed&&i===codes.indexOf('er')?'ɜː':'ə(r)';return ipaMap[c]||c}).join('')}
const cues={
  clown:'cl 连读 /kl/，ow 读 /aʊ/，最后用鼻音 /n/ 收尾。',
  energy:'分三拍读 en · er · gy，重音在第一拍；g 在 e 前面读 /dʒ/。',
  complex:'分两拍读 com · plex。重音在第一拍，词尾 x 发 /ks/。',
  'film star':'先读 film，再读 star。注意 film 末尾的 /l/ 和 /m/。',
  'pop star':'先读 pop，再读 star。注意两个词中间的空格。',
  treasure:'ea 在重读音节常读 /iː/，在 treasure、head 这类词读 /e/；s 读 /ʒ/。',
  teacher:'ea 读 /iː/，ch 读 /tʃ/，最后轻读 er。',
  easier:'先读 easy，再听结尾的变化。写比较级时把 y 变成 i，再加 er。',
  cow:'ow 读 /aʊ/，和 how 中的 ow 发音相同。',
  show:'sh 读 /ʃ/，ow 和 snow 中的 ow 发音相同。',
  reading:'ea 发 /iː/，末尾 ing 发 /ɪŋ/。',
  photo:'ph 合起来发 /f/，不要把 h 单独读出来。',
  'make bed':'说“整理床铺”时，常说 make my bed 或 make the bed。',
  'clean bedroom':'说“打扫卧室”时，常说 clean my bedroom。'
}
const groups=[
 ['ow','aw','cow how down brown town clown now cloud'],['ow','ow','show snow yellow window rainbow grown-up'],
 ['ee','iy','tree green see bee sheep feet sleep three feed week'],['ea','iy','sea tea teacher reading eating meat beach leaf leaves dream clean'],
 ['igh','ay','light night bright lights'],['sh','sh','she shop fish shoes wash show dishwasher'],['ch','ch','chair teacher lunch beach choose kitchen'],
 ['ph','f','photo dolphin elephant'],['ai','ey','train rain rainbow wait straight'],['ay','ey','day play playing'],
 ['oo','uh','book look foot'],['oo','uw','food moon room zoo school'],['ar','aa r','star farm car park farmer'],
 ['oa','ow','boat goat coat road'],['er','er','teacher farmer singer sister energy brother'],['ng','ng','sing ring king running playing reading'],
 ['ck','k','duck clock black socks rock'],['cl','k l','clown clock clap cloud clean classroom'],['st','s t','star study start station stop'],
 ['ir','er','bird girl shirt first'],['ur','er','nurse turn purple'],['or','ao r','horse short sport morning'],
 ['a','ae','cat bag hat bat apple black rabbit'],['e','eh','bed pen hen red egg leg energy'],['i','ih','pig sit fish milk big film'],
 ['u','ah','bus cup sun fun run jump'],['x','k s','box fox complex six']
]
const shortGloss={complex:'复杂的',energy:'精力；能量',clown:'小丑','film star':'电影明星',easier:'更容易的',treasure:'宝藏',fair:'集市；公平的'}
function focusLine(w){
  if(Object.hasOwn(cues,w))return cues[w]
  if(Object.hasOwn(window.kidData.hints,w))return window.kidData.hints[w]
  if(w.includes(' '))return '按空格分开读，再把短语连起来。'
  const match=groups.find(([sp,ph,words])=>words.split(' ').includes(w)&&w.includes(sp))
  return match?match[0]+' 在这类词读 /'+soundCodesIpa(match[1].split(' '),['ir','ur'].includes(match[0]))+'/。':phonicsRuleHint(w,itemFor(w,allMetas()).ipa,'先慢读，再把各个音连起来。')
}
function brief(w,cn){
  const own=data.customWords?.find(x=>norm(x.word)===w)?.gloss
  const meaning=(own&&!own.startsWith('请按')?own:null)||(Object.hasOwn(shortGloss,w)?shortGloss[w]:cn)
  return String(meaning||'').split('\n')[0].replace(/^(?:n|v|adj|adv|a|vi|vt|prep)\.\s*/,'').split(/[；;,，]/).slice(0,2).join('；')
}
function voice(text,lang='en-GB',label=text,rate=.82){
  return '<button type="button" class="readLine" data-line="'+e(text)+'" data-lang="'+lang+'" data-rate="'+rate+'">🔊 '+e(label)+'</button>'
}
function exampleRows(w){
  if(!Object.hasOwn(examples,w))return ''
  const pairs=examples[w]
  const known=new Set([...learnedVocabulary().map(x=>norm(x.word)),...data.records.flatMap(r=>(r.reviewedWords||[]).filter(x=>typeof x==='string'&&!(r.errors||[]).includes(x)).map(norm))])
  const score=i=>pairs[i].toLowerCase().split(/[^a-z']+/).filter(x=>x&&!w.split(' ').includes(x)&&!known.has(x)).length
  const shown=[0,2].sort((a,b)=>score(a)-score(b))
  // 预加载展示例句的音频包，点读时可直接播放（手机点按权限不丢失）
  shown.forEach(i=>window.preloadSentenceAudio?.(pairs[i],'en-GB'))
  return shown.map(i=>'<span class="miniPair">'+voice(pairs[i])+voice(pairs[i+1],'zh-CN')+'</span>').join('')
}
function relatives(w){
  if(!Object.hasOwn(window.kidData.chunks,w))return ''
  const known=new Set([...learnedVocabulary().map(x=>norm(x.word)),...data.records.flatMap(r=>(r.reviewedWords||[]).filter(x=>typeof x==='string').map(norm))])
  const matches=(word,sp,ph)=>window.kidData.chunks[word]?.some(([letters,sound])=>letters===sp&&sound===ph)
  const group=groups.find(([sp,ph,words])=>matches(w,sp,ph)&&words.split(' ').includes(w))
  if(!group)return ''
  const [sp,ph,words]=group
  const others=words.split(' ').filter(x=>x!==w&&matches(x,sp,ph)).sort((a,b)=>Number(known.has(b))-Number(known.has(a))).slice(0,3)
  if(!others.length)return ''
  return '<h3>一起拼 · '+sp+' /'+soundCodesIpa(ph.split(' '),['ir','ur'].includes(sp))+'/</h3><div class="practiceBar">'+others.map(x=>voice(x)).join('')+'</div>'
}
const displayNames=Object.fromEntries([...window.MASTER_DAILY_PLAN.flatMap(day=>day.words),...learnedVocabulary()].map(x=>[norm(x.word),x.word]))
function practice(w,detail,r){
  const codes=Object.hasOwn(phones,w)?phones[w]:null
  const pieces=Object.hasOwn(window.kidData.chunks,w)?window.kidData.chunks[w]:null
  const rawName=Object.hasOwn(displayNames,w)?displayNames[w]:w
  // 分音显示与音频都以整词英式音标的切片为准
  const chunkSlices=pieces?window.chunkIpaSlices?.(w):null
  const phoneSlices=codes?window.phoneIpaSlices?.(w):null
  const sliceCodes=slice=>window.ipaSliceAudioCodes?window.ipaSliceAudioCodes(slice||'').join(' '):''
  let offset=0
  const wordHtml=pieces?pieces.map(([letters,sound],ci)=>letters==='/'?(offset++,' / '):'<button type="button" class="piece" data-piece="'+(chunkSlices?sliceCodes(chunkSlices[ci])||'∅':sound)+'">'+phonicsBlockHtml(rawName.slice(offset,(offset+=letters.length)))+'</button>').join(''):phonicsBreakdownHtml(w)
  const stressed=/\b(earth|turn|thursday|nurse|curly|curlier|first|third|bird|girl|worst|thirsty|shirt|purple|circus|burn|work|homework|herbivores)\b/.test(w)
  // 逐音按钮按英式音素逐个显示（如 costume 的 u 显示 /j/ /uː/），不发音的音素不显示
  const soundTokens=phoneSlices?phoneSlices.flatMap((slice,index)=>codes[index]==='/'?['/']:window.alignArpToIpa?tokenizeIpa(slice):[slice]):null
  const sounds=codes?(soundTokens?soundTokens.map(tok=>tok==='/'?'<span> / </span>':'<button type="button" data-sound="'+sliceCodes(tok)+'">/'+tok+'/</button>').join(''):codes.map((c,index)=>c==='/'?'<span> / </span>':'<button type="button" data-sound="'+c+'">/'+soundCodesIpa([c],stressed&&index===codes.indexOf('er'))+'/</button>').join('')):''
  const sequence=soundTokens?soundTokens.map(tok=>tok==='/'?'/':sliceCodes(tok)).join(' '):(codes?codes.join(' '):'')
  const cn=brief(w,detail.gloss&&!detail.gloss.startsWith('请按')?detail.gloss:r?.gloss)
  const ex=exampleRows(w)
  return '<div class="kidPractice"><div class="bigWord">'+wordHtml+'</div><p>'+e(focusLine(w))+'</p>'+
    (sounds?'<small>英式48音标分音 · 点字母块或音标听一听</small><div class="practiceBar">'+sounds+'</div>':'')+
    '<div class="practiceBar">'+(codes?'<button type="button" data-sequence="'+sequence+'">逐音听</button>':'')+voice(w,'en-GB','慢读',.57)+voice(w,'en-GB','正常读',.95)+'</div>'+
    '<div class="kidMeaning">'+(detail.ipa?ipaStatusHtml(w,detail.ipa):e(normalizeIpa(r?.ipa||'')))+(cn?voice(cn,'zh-CN',cn):'')+'</div>'+
    (ex?'<h3>放进句子里</h3>'+ex:'')+relatives(w)+'</div>'
}
let currentAudio,run=0
function endAudio(){
  run++;currentAudio?.pause();currentAudio=null
  document.querySelectorAll('[data-sound].playing,[data-piece].playing').forEach(b=>b.classList.remove('playing'))
}
let kidSoundsPromise=null;
function ensureKidSounds(){
  if(window.kidSounds)return Promise.resolve();
  if(!kidSoundsPromise)kidSoundsPromise=new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src='./kids-sounds.js?v=125';
    script.onload=resolve;script.onerror=()=>{kidSoundsPromise=null;reject(new Error('sounds load failed'));};
    document.head.appendChild(script);
  });
  return kidSoundsPromise;
}
document.addEventListener('click',async ev=>{
  endAudio()
  const btn=ev.target.closest('[data-sequence],[data-sound],[data-piece]')
  if(!btn)return
  ev.preventDefault()
  window.speechSynthesis?.cancel();activePronunciationAudio?.pause?.();const token=run,seq=(btn.dataset.sequence||btn.dataset.piece||btn.dataset.sound).split(' ')
  const nodes=btn.dataset.sequence?[...btn.closest('.kidPractice').querySelectorAll('[data-sound]')]:[btn]
  const card=btn.closest('.kidPractice'),marks=[...card.querySelectorAll('[data-piece]')].flatMap(x=>x.dataset.piece==='∅'?[]:x.dataset.piece.split(' ').filter(Boolean).map(()=>x))
  if(btn.dataset.piece==='∅'){showActionToast('这个字母不单独发音。');return}
  const cleanSeq=seq.filter(c=>c&&c!=='∅');seq.length=0;seq.push(...cleanSeq);if(!seq.length)return
  try{await ensureKidSounds();}catch{showActionToast('分音音频加载失败，请检查网络后重试。');return;}
  let i=0
  const audio=currentAudio=new Audio()
  function next(){
    if(token!==run||!seq.length)return
    const code=seq.shift()
    if(code==='/'){setTimeout(next,280);return}
    const mark=btn.dataset.piece?btn:nodes[i],other=btn.dataset.sequence?marks[i]:btn.dataset.sound?marks[[...card.querySelectorAll('[data-sound]')].indexOf(btn)]:null;i++;mark?.classList.add('playing');other?.classList.add('playing')
    audio.src='data:audio/wav;base64,'+window.kidSounds[code]
    audio.onended=()=>{mark?.classList.remove('playing');other?.classList.remove('playing');setTimeout(next,75)}
    audio.play().catch(()=>{mark?.classList.remove('playing');other?.classList.remove('playing');if(run===token)showActionToast('分音播放失败，请检查媒体音量和浏览器权限。')})
  }
  next()
},true)
document.addEventListener('close',()=>{endAudio();activePronunciationAudio?.pause?.();window.speechSynthesis?.cancel()},true)
function gradeList(){return [...document.querySelectorAll('#correctionWords [data-correction-word]')].map(x=>norm(x.value))}
document.getElementById('gradeLearn').onclick=()=>{const w=gradeList()[0];if(w)showDictionaryDetail(w);else showActionToast('当前没有可练习的词。')}
let detailSeq=0
window.inlineDictionary=async w=>{
  const ticket=++detailSeq,box=document.getElementById('inlineLex'),detail=itemFor(w,allMetas())
  const listWords=gradeList(),i=listWords.indexOf(w)
  const paint=r=>{
    box.innerHTML=practice(w,detail,r)+'<div class="practiceBar"><button type="button" class="kidStar"></button>'+
      (i>=0?'<button type="button" class="prevKid" '+(i===0?'disabled':'')+'>上一个</button><small>'+(i+1)+' / '+listWords.length+'</small><button type="button" class="nextKid" '+(i===listWords.length-1?'disabled':'')+'>下一个</button>':'')+'</div>'
    const star=box.querySelector('.kidStar')
    const refresh=()=>star.textContent=list('studyBook').includes(w)?'移出生词本':'收藏生词'
    refresh();star.onclick=()=>{if(toggle('studyBook',w))refresh();else star.textContent='保存失败'}
    if(i>=0){
      box.querySelector('.prevKid').onclick=()=>showDictionaryDetail(listWords[i-1])
      box.querySelector('.nextKid').onclick=()=>showDictionaryDetail(listWords[i+1])
    }
  }
  paint(null)
  if(!detail.ipa||detail.gloss?.startsWith('请按')){
    const r=await lookup(w)
    if(r&&ticket===detailSeq&&!box.querySelector('.playing,[aria-pressed=true]'))paint(r)
  }
}


function dictionary(term){
  page.innerHTML='<h2>英汉查词</h2><form><input aria-label="英文单词或短语" maxlength="100" placeholder="单词或短语，如 good morning" required><button>查询</button></form><div class="hit" aria-live="polite"></div><details><summary>下载离线词库 · ECDICT 77 万词目</summary><p>默认按需加载。下载完整词库约 72 MB，建议使用 Wi-Fi。浏览器清理数据后可能需要重新下载。</p><button id="getLex">下载离线词库</button><p id="lexState"></p><a href="https://github.com/skywind3000/ECDICT" target="_blank" rel="noopener">词库来源</a></details>'
  const form=page.querySelector('form'),field=form.elements[0],hit=page.querySelector('.hit')
  const btn=page.querySelector('#getLex')
  if(location.protocol==='file:'){btn.hidden=true;page.querySelector('#lexState').textContent='本地版已包含完整词库。'}
  else{btn.onclick=downloadAll;update()}
  field.value=term
  form.onsubmit=async ev=>{
    ev.preventDefault()
    const word=norm(field.value)
    if(!/^[a-z][a-z .’'-]*$/i.test(word)){hit.textContent='请输入英文单词或短语。';return}
    const token=++generation
    hit.textContent='正在查询…';notice.textContent=''
    const r=await lookup(word)
    if(token!==generation)return
    const base=itemFor(word,allMetas())
    hit.innerHTML='<div class="libCard">'+practice(word,base,r)+'<div class="libRow"><button class="star"></button></div></div><label>首次听写日期<input type="date"></label><button class="schedule">加入听写与复习</button><p>收藏不会改变听写清单。实际听写并保存批改后才安排复习。</p>'
    const refreshTitle=hit.querySelector('.bigWord');refreshTitle.setAttribute('aria-label',word)
    const star=hit.querySelector('.star'),date=hit.querySelector('input'),add=hit.querySelector('.schedule')
    const refresh=()=>star.textContent=list('studyBook').includes(word)?'移出生词本':'收藏到生词本'
    refresh();star.onclick=()=>{toggle('studyBook',word);refresh()}
    date.value=plus(realToday(),1);date.min=realToday()
    const existing=()=>data.customWords.find(x=>norm(x.word)===word)
    function status(){
      if(existing()){add.disabled=true;date.disabled=true;date.value=existing().addedDate;add.textContent='已加入 · 可在家长新增词中改期'}
    }
    status()
    add.onclick=async()=>{
      const day=date.value
      if(!day||!date.checkValidity()){notice.textContent='请选择今天或以后的日期。';return}
      add.disabled=true;date.disabled=true;add.textContent='正在补全…'
      try{
        const entry=await enrichCustomEntry({word},day)
        if(token!==generation||!d.open)return
        if(!existing()){
          const before=JSON.stringify(data)
          try{data.customWords.push(entry);syncParentAddedLedger(word,day);save()}
          catch(err){data=JSON.parse(before);throw err}
          render()
        }
        notice.textContent=word+' 已加入 '+existing().addedDate+' 听写'
      }catch{notice.textContent='请检查保存状态和本机存储空间。'}
      finally{date.disabled=add.disabled=false;add.textContent='加入听写与复习';status()}
    }
  }
  if(term)form.requestSubmit();else field.focus()
}
function book(){
  const words=list('studyBook')
  page.innerHTML='<h2>生词本 · '+words.length+'</h2><p>点单词查看释义、听发音或安排听写。移出收藏会保留原有听写记录。</p>'
  if(!words.length)page.insertAdjacentHTML('beforeend','<p>还没有生词。先到「查词」收藏一个单词吧。</p>')
  words.forEach(w=>{
    const item=data.customWords.find(x=>norm(x.word)===w)
    const row=document.createElement('div');row.className='libRow'
    row.innerHTML='<button>'+e(w)+'</button><small>'+e(item?'已加入 '+item.addedDate:'仅收藏')+'</small><button>移出</button>'
    row.firstChild.onclick=()=>openTab(0,w)
    row.lastChild.onclick=()=>{if(toggle('studyBook',w))openTab(1)}
    page.append(row)
  })
}

function catalog(){
  page.innerHTML='<h2>儿童英语拓展中心</h2><h3>网站导航 · 8 类 17 项</h3><p>年龄与难度仅为选材建议。外部网站需联网，请家长陪同，费用以各站为准。</p><input aria-label="搜索资源" placeholder="搜索名称、主题或练习方法"><div class="libRow"><select aria-label="难度"><option value="">全部难度</option><option>启蒙</option><option>初级</option><option>进阶</option></select><select aria-label="分类"><option value="">全部分类</option>'+[...new Set(resources.map(r=>r[1]))].map(v=>'<option>'+v+'</option>').join('')+'</select><button aria-pressed="false">只看收藏</button></div><div class="libGrid"></div>'
  const [query,level,kind,only]=page.querySelectorAll('input,select,button'),grid=page.lastChild
  function draw(){
    grid.replaceChildren()
    for(const [name,type,grade,intro,cost,url,age] of resources){
      const fav=list('kidsFavorites').includes(url)
      if((only.ariaPressed==='true'&&!fav)||(level.value&&grade!==level.value)||(kind.value&&type!==kind.value)||!norm([name,type,grade,intro,cost].join(' ')).includes(norm(query.value)))continue
      const card=document.createElement('div');card.className='libCard'
      card.innerHTML='<small>'+age+' 岁 · '+grade+' · '+type+' · '+cost+'</small><h3>'+name+'</h3><p>'+intro+'</p><div class="libRow"><a target="_blank" rel="noopener noreferrer" href="'+url+'">打开网站 ↗</a><button>'+(fav?'取消收藏':'收藏')+'</button></div>'
      card.querySelector('button').onclick=()=>{toggle('kidsFavorites',url);draw()}
      grid.append(card)
    }
    if(!grid.childElementCount)grid.textContent='暂无匹配资源，试试切换分类或取消筛选。'
  }
  query.oninput=level.onchange=kind.onchange=draw

  only.onclick=()=>{only.ariaPressed=String(only.ariaPressed!=='true');draw()}
  draw()
}
const grading=document.getElementById('correctionWords')
const expanded=new Set()
function populate(){
  for(const box of grading.querySelectorAll('[data-grade-word]')){
    const w=box.dataset.gradeWord
    const hint=box.parentElement.querySelector('.phonics-detail');if(hint)hint.textContent=focusLine(w)
    if(!Object.hasOwn(examples,w)){box.hidden=true;continue}
    box.innerHTML='<button type="button" class="miniToggle"></button><span class="miniBody" hidden></span>'
    const button=box.firstChild
    const refresh=()=>{
      const on=expanded.has(w)
      button.textContent=on?'收起例句':'听例句'
      button.setAttribute('aria-expanded',String(on))
      box.lastChild.hidden=!on
      if(on)box.lastChild.innerHTML=exampleRows(w)
    }
    button.onclick=()=>{if(expanded.has(w))expanded.delete(w);else expanded.add(w);refresh()}
    refresh()
  }
}
grading.addEventListener('click',ev=>{
  if(ev.target.closest('[data-grade-word]')){ev.preventDefault();ev.stopPropagation()}
})
new MutationObserver(populate).observe(grading,{childList:true})
populate()
function update(){
  if(!page.querySelector('#getLex'))return
  page.querySelector('#getLex').disabled=download
  page.querySelector('#lexState').textContent=progress
}
async function downloadAll(){
  download=true;progress='正在准备…';update()
  let next=0,count=0
  try{
    const c=await caches.open('phonics-lex-1')
    const worker=async()=>{
      while(next<512){
        const path='./lex/'+(next++)+'.js'
        if(!await c.match(path))await c.add(path)
        progress='已缓存 '+(++count)+' / 512';update()
      }
    }
    await Promise.allSettled(Array.from({length:5},worker))
    progress=count===512?'完整词库已缓存。':'已缓存 '+count+' 份，请检查网络和存储空间，再点下载可续传。'
  }catch{progress='当前环境无法缓存，请使用 HTTPS 或本地完整版。'}
  finally{download=false;update()}
}
})()





