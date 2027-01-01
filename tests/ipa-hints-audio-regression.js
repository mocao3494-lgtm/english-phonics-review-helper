const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
global.window={}
for(const name of ['kids-data','course-ipa'])require('../'+name+'.js')
require('../audio-gb/index.js')
const app=fs.readFileSync(__dirname+'/../app.js','utf8')
const library=fs.readFileSync(__dirname+'/../library.js','utf8')
const extract=name=>{const i=app.indexOf('const '+name+'=');let j=app.indexOf('=',i)+1,depth=0,quote='',esc=false;for(let k=j;k<app.length;k++){const c=app[k];if(quote){if(esc)esc=false;else if(c==='\\')esc=true;else if(c===quote)quote='';continue}if(c==="'"||c==='"'||c==='`'){quote=c;continue}if('([{'.includes(c))depth++;if(')]}'.includes(c))depth--;if(c===';'&&depth===0)return eval('('+app.slice(j,k)+')')}throw Error(name)}
const CI=window.COURSE_IPA
// 1) WORD_INFO / MANUAL / FALLBACK 与整词英式音标一致
for(const [w,v] of Object.entries(extract('WORD_INFO'))){
  assert.equal(v[1],CI[w],`WORD_INFO ${w} ${v[1]} != ${CI[w]}`)
  assert(!/[（(][^）)]*[）)]/.test(v[2]||''),`WORD_INFO chunk 括号废话 ${w} ${v[2]}`)
}
for(const [w,v] of Object.entries(extract('MANUAL_IPA_VARIANTS')))if(CI[w])assert.equal(v.uk,CI[w],`MANUAL ${w}`)
for(const [w,v] of Object.entries(extract('COURSE_IPA_FALLBACK')))if(CI[w])assert.equal(v,CI[w],`FALLBACK ${w}`)
assert.equal(CI.phrase,'/freɪz/')
assert.equal(CI.documentary,'/ˌdɒkjəˈment(ə)ri/')
assert.equal(Object.keys(CI).length,862)
// 2) 分音切片拼起来等于整词音标（去重音）
const norm=w=>String(w||'').trim().toLowerCase()
const localIpa=w=>CI[norm(w)]||CI[norm(w).replace(/[!?]+$/,'')]||''
const alignStart=app.indexOf('// 分音对齐')
const alignEnd=app.indexOf('window.alignArpToIpa=alignArpToIpa;')
assert(alignStart>0&&alignEnd>alignStart)
eval(app.slice(alignStart,alignEnd)+'window.alignArpToIpa=alignArpToIpa;')
const strip=s=>String(s).replace(/[ˈˌ]/g,'')
let chunkWords=0
for(const w of Object.keys(window.kidData.chunks)){
  const slices=window.chunkIpaSlices(w)
  assert(slices,w+' chunk slices')
  assert.equal('/'+slices.join('')+'/',strip(CI[w]),w+' chunk slices join')
  const phoneSlices=window.phoneIpaSlices(w)
  assert.equal('/'+phoneSlices.join('')+'/',strip(CI[w]),w+' phone slices join')
  chunkWords++
}
assert.equal(chunkWords,642)
const sliceOf=(w,letters)=>{const i=window.kidData.chunks[w].findIndex(([l])=>l===letters);return window.chunkIpaSlices(w)[i]}
assert.equal(sliceOf('saturday','ur'),'ə')
assert.equal(sliceOf('documentary','ar'),'(ə)r')
assert.equal(sliceOf('kangaroo','ar'),'ər')
assert.equal(sliceOf('treasure','ea'),'e')
assert.equal(sliceOf('treasure','ure'),'ə(r)')
assert.equal(sliceOf('costume','u'),'juː')
assert.equal(sliceOf('tuesday','ue'),'juː')
assert.equal(sliceOf('grass','a'),'ɑː')
assert.equal(sliceOf('happy','y'),'i')
// 3) 提示：无孤例式“这里读”（词义区分除外），无旧式无条件 r 控制元音说法
const meaningWhitelist=new Set(['read a comic','lives','close'])
for(const [w,h] of Object.entries(window.kidData.hints)){
  if(!meaningWhitelist.has(w))assert(!/这里(的|读|按|表示|是)/.test(h),`孤例提示 ${w} ${h}`)
  assert(!/^[A-Za-z' ]+：?[A-Za-z']+(连读)?发\/[^/]*\(r\)\/$/.test(h),`无条件(r)提示 ${w} ${h}`)
  assert(!/er重读\/ɜː\(r\)\/非重读/.test(h),`旧er提示 ${w} ${h}`)
}
// 4) 英式音频：862词全覆盖，32包存在且可解码
assert.deepEqual(Object.keys(window.GB_AUDIO_INDEX).sort(),Object.keys(CI).sort())
assert.equal(window.GB_AUDIO_SHARDS,32)
let audioWords=0
for(let si=0;si<window.GB_AUDIO_SHARDS;si++){
  const file=path.join(__dirname,'..','audio-gb',`audio-${String(si).padStart(2,'0')}.js`)
  const before=Object.keys(window.__gbAudio||{}).length
  delete require.cache[require.resolve(file)]
  require(file)
  const added=Object.keys(window.__gbAudio).length-before
  assert(added>=25&&added<=27,`shard ${si} words ${added}`)
  audioWords+=added
}
assert.equal(audioWords,862)
for(const [w,b64] of Object.entries(window.__gbAudio)){
  const buf=Buffer.from(b64,'base64')
  assert(buf.length>800,w+' audio size '+buf.length)
  assert(buf[0]===0xff&&(buf[1]&0xe0)===0xe0,w+' mp3 frame sync')
  assert.equal(window.GB_AUDIO_INDEX[w]>=0,true)
}
// 5) 发音路径不再走美式
assert(!app.includes('&type=2')&&!library.includes('&type=2'),'youdao type=2 美式残留')
assert(!app.includes("lang='en-US'")&&!library.includes("'en-US'"),'en-US 残留')
assert(app.includes('audio-gb/audio-'),'gb audio lazy load')
console.log('IPA hints+audio OK',chunkWords,'chunk words,',audioWords,'gb audio words')
