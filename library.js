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
  return {name,ipa:phonetic?'/'+phonetic.replaceAll("'",'ˈ').replaceAll(':','ː')+'/':'',
    gloss:cn.replaceAll('\\n','\n'),definition:en.replaceAll('\\n','\n'),
    pos:pos||cn.match(/^[a-z]{1,5}\./)?.[0]||'',exchange,frequency:Number(frequency)>0?frequency:''}
}
window.studyLookup=lookup
const d=document.createElement('dialog'),e=escapeHtml
d.id='studyLibrary';d.setAttribute('aria-label','英语学习工具')
document.body.append(d)
d.innerHTML='<div class="libTop"><button>查词</button><button>生词本</button><button>儿童资源</button><button aria-label="关闭">关闭</button></div><div class="libPage"></div><div role="status"></div>'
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
document.querySelectorAll('#studyTools button').forEach((b,i)=>b.onclick=buttons[i].onclick=()=>openTab(i))

document.getElementById('gradeSearch').onclick=()=>openTab(0)
document.getElementById('gradeOffline').onclick=()=>{
  openTab(0)
  page.querySelector('details').open=true
  page.querySelector('input').blur()
  page.querySelector('details').scrollIntoView({block:'nearest'})
}
buttons[3].onclick=()=>d.close();
document.getElementById('detailToBook').onclick=()=>{
  const detail=document.getElementById('dictionaryDetailDialog')
  detail.close();openTab(0,detail.dataset.term)
}

const paired={
  complex:['由多个复杂且彼此相关的部分构成的整体。','化学中的配合物，由中心原子和与它结合或配位的其他原子组成。','心理学中的情结。某些情绪和冲动虽然被压抑、未被自己察觉，仍会影响行为。','结构复杂的，由相互关联的部分组成。'],
  energy:['物理学中的能量，表示物理系统做功的能力，单位有焦耳或尔格。','使劲、用力。','积极进取的干劲或动力。','富有想象力、生动活泼的风格，尤其指文风。']
}
const translations=new Map()
function definitions(r){
  if(!r?.definition)return ''
  return r.definition.split('\n').filter(Boolean).map((line,i)=>{
    const text=line.replace(/^(?:n|a|v|adv|adj|vi|vt|s|r)\.\s*/i,'')
    const cn=Object.hasOwn(paired,r.name)?paired[r.name][i]:''
    return '<span class="sense"><button type="button" class="readLine" data-lang="en-US" data-line="'+e(text)+'">🔊 '+e(line)+'</button><span class="senseCN" data-fixed="'+e(cn||'')+'"></span></span>'
  }).join('')
}
function showCN(target,cn,machine){
  target.innerHTML='<button type="button" class="readLine" data-lang="zh-CN" data-line="'+e(cn)+'">🔊 '+(machine?'机译 · ':'中文 · ')+e(cn)+'</button>'
}
async function translateSenses(root){
  const pending=[]
  for(const target of root.querySelectorAll('.senseCN:empty')){
    const text=target.previousElementSibling.dataset.line
    const key='ec-zh-1:'+text
    let cn=target.dataset.fixed
    try{cn=cn||localStorage.getItem(key)}catch{}
    if(cn){showCN(target,cn,!target.dataset.fixed);continue}
    target.textContent='正在查询中文…'
    pending.push({target,text,key})
  }
  while(pending.length&&root.isConnected){
    const batch=pending.splice(0,6)
    const q=batch.map(x=>x.text).join('\n')
    try{
      if(!translations.has(q)){
        const task=fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q='+encodeURIComponent(q),{signal:AbortSignal.timeout(8500)})
          .then(resp=>resp.json()).then(res=>res[0].map(v=>v[0]).join('').trim().split(/\r?\n/))
          .finally(()=>translations.delete(q))
        translations.set(q,task)
      }
      const result=await translations.get(q)
      if(result.length!==batch.length||result.some(x=>!x.trim()))throw Error()
      result.forEach((cn,i)=>{
        const {target,key}=batch[i]
        showCN(target,cn,true)
        try{if(localStorage.length<400)localStorage.setItem(key,cn)}catch{}
      })
    }catch{
      for(const {target} of batch){
        target.innerHTML='<button type="button">中文暂不可用，点此重试</button>'
        target.firstChild.onclick=()=>{target.replaceChildren();translateSenses(root)}
      }
    }
  }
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
  const text=btn.dataset.line,lang=btn.dataset.lang
  if(btn.classList.contains('headRead')){speakWord(text);return}
  activePronunciationAudio?.pause?.()
  speaking=btn;btn.setAttribute('aria-pressed','true')
  const done=()=>{if(speaking===btn){speaking=null;btn.removeAttribute('aria-pressed')}}
  const fallback=()=>{
    if(speaking!==btn)return
    const url='https://dict.youdao.com/dictvoice?audio='+encodeURIComponent(text)+'&le='+(lang==='zh-CN'?'zh':'en')+'&type=2'
    if(!playPronunciationAudio(url,text,done)){done();return}
    activePronunciationAudio.onended=done
  }
  try{
    const synth=window.speechSynthesis
    synth.cancel();synth.resume()
    const u=new SpeechSynthesisUtterance(text)
    u.lang=lang;u.rate=.85
    u.onend=done;u.onerror=fallback
    synth.speak(u)
  }catch{fallback()}
},true)
document.addEventListener('toggle',ev=>{
  if(ev.target.matches?.('details.bilingual')&&ev.target.open)translateSenses(ev.target)
},true)
document.addEventListener('close',stopReading,true)


function wordForms(r){
    const labels={p:'过去式',d:'过去分词',i:'现在分词',3:'第三人称单数',s:'复数',r:'比较级',t:'最高级',0:'原形'}
    const forms=(r?.exchange||'').split('/').map(v=>v.split(':')).filter(([k])=>Object.hasOwn(labels,k)).map(([k,v])=>labels[k]+' '+v).join('　')

    return forms
}
let detailRequest=0
window.inlineDictionary=async word=>{
  const request=++detailRequest,box=document.getElementById('inlineLex')
  box.innerHTML='<strong>ECDICT 英汉词典</strong><p>正在查词…</p>'
  const r=await lookup(word)
  if(request!==detailRequest)return
  const forms=wordForms(r)
  box.innerHTML='<strong>ECDICT 英汉词典</strong><p>'+e(r?.gloss||(r===null?'词库暂不可用，请联网重试。':'暂无中文释义，可展开在线英文补充。'))+'</p>'+
    (forms?'<p>'+e(forms)+'</p>':'')+
    '<small>'+e([r?.frequency?'词频排名 '+r.frequency:''].filter(Boolean).join('　'))+'</small>'+
    (r?.definition?'<details class="bilingual"><summary>中英释义 · 点读</summary>'+definitions(r)+'</details>':'')+
    '<div><button type="button">听发音</button> <button type="button"></button></div>'
  const [play,star]=box.lastElementChild.querySelectorAll('button')
  play.onclick=()=>speakWord(word)
  const refresh=()=>star.textContent=list('studyBook').includes(word)?'移出生词本':'收藏到生词本'
  star.onclick=()=>{if(toggle('studyBook',word))refresh();else star.textContent='保存失败，请检查空间'}
  refresh()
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
    const cn=base.gloss.startsWith('请按')?'':base.gloss
    const forms=wordForms(r)
    const gloss=r?.gloss||(r===null?'词库暂时不可用，请联网重试。':'未收录中文释义，可在线查询。')
    hit.innerHTML='<div class="libCard"><h3>'+e(word)+'</h3><small>'+e(base.ipa||r?.ipa||'暂无音标')+'</small> <button class="voice">听发音</button>'+
      (cn?'<p>课程释义 · '+e(cn)+'</p>':'')+'<p>'+e(gloss)+'</p>'+
      (forms?'<p>'+e(forms)+'</p>':'')+(r?.frequency?'<small>词频排名 '+e(r.frequency)+'</small>':'')+
      (r?.definition?'<details class="bilingual"><summary>中英释义 · 点读</summary>'+definitions(r)+'</details>':'')+
      '<div class="libRow"><button class="star"></button><a target="_blank" rel="noopener noreferrer" href="https://dict.youdao.com/result?lang=en&word='+encodeURIComponent(word)+'">有道在线查词 ↗</a></div></div><label>首次听写日期<input type="date"></label><button class="schedule">加入听写与复习</button><p>首次实际听写并保存批改后，按原有规则安排复习。仅收藏不会改变听写清单。</p>'
    hit.querySelector('.voice').onclick=()=>speakWord(word)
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
// Only hydrate the current correction list. Keep dictionary data out of grading records.
const grading=document.getElementById('correctionWords')
const recent=new Map(),opened=new Set()
async function cardLookup(word){
  if(recent.has(word))return recent.get(word)
  const item=await lookup(word)
  if(item!==null){
    recent.set(word,item)
    if(recent.size>300)recent.delete(recent.keys().next().value)
  }
  return item
}
async function fillCard(box){
  const word=norm(box.dataset.gradeWord)
  const r=await cardLookup(word)
  if(!box.isConnected)return
  const parts=word.split(' ')
  let body='',preview=''
  if(r){
    preview=r.gloss.split('\n')[0]||r.definition.split('\n')[0]||'暂无释义'
    body=[r.gloss.split('\n').slice(1).join('\n'),wordForms(r),r.frequency?'词频排名 '+r.frequency:''].filter(Boolean).map(v=>'<span>'+e(v)+'</span>').join('')+definitions(r)
  }else if(r===false&&parts.length>1){
    preview='未收录整条短语，以下为分词释义'
    for(const part of parts){
      const item=await cardLookup(part)
      body+='<span>'+e(part)+' · '+e(item?.gloss?.split('\n')[0]||'暂无释义')+'</span>'
    }
  }else preview=r===null?'词库未加载，请联网重试':'未收录，保留上方课程释义'
  if(!box.isConnected)return
  box.innerHTML='<strong>ECDICT</strong> '+e(preview)+(body?'<button type="button"></button><span class="moreLex">'+body+'</span>':r===null?'<button type="button">重试</button>':'')
  const btn=box.querySelector('button')
  const read=document.createElement('button')
  read.type='button';read.className='readLine headRead';read.dataset.line=word
  read.textContent='🔊 '+word
  box.firstElementChild.after(read)
  if(!btn)return
  if(!body){btn.onclick=()=>fillCard(box);return}
  const toggleDetail=()=>{
    const expanded=opened.has(word)
    btn.textContent=expanded?'收起释义':'展开详情'
    btn.setAttribute('aria-expanded',String(expanded))
    box.lastChild.hidden=!expanded
    if(expanded)translateSenses(box)
  }
  btn.onclick=()=>{if(opened.has(word))opened.delete(word);else opened.add(word);toggleDetail()}
  toggleDetail()
}
let version=0
function populate(){
  const current=++version,queue=Array.from(grading.querySelectorAll('[data-grade-word]'))
  async function worker(){
    while(current===version&&queue.length)await fillCard(queue.shift())
  }
  for(let i=0;i<3;i++)worker()
}
grading.addEventListener('click',ev=>{
  if(ev.target.closest('[data-grade-word]')){ev.preventDefault();ev.stopPropagation()}
})
new MutationObserver(populate).observe(grading,{childList:true})
populate()
window.addEventListener('online',populate)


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
    populate();progress=count===512?'完整词库已缓存。':'已缓存 '+count+' 份，请检查网络和存储空间，再点下载可续传。'
  }catch{progress='当前环境无法缓存，请使用 HTTPS 或本地完整版。'}
  finally{download=false;update()}
}
})()




