const assert=require('node:assert/strict')
const fs=require('node:fs')
global.window={}
require('../kids-data.js')
const app=fs.readFileSync(__dirname+'/../app.js','utf8')
const library=fs.readFileSync(__dirname+'/../library.js','utf8')
// 与 app.js sentenceAudioShard 相同的哈希
const shardOf=text=>{const key=String(text||'').trim().toLowerCase();let h=5381;for(let i=0;i<key.length;i++)h=((h*33)^key.charCodeAt(i))>>>0;h^=h>>>13;h=Math.imul(h,0x5bd1e995)>>>0;h^=h>>>15;return (h>>>0)%32}
assert(app.includes('(h>>>0)%32'),'app.js 分包哈希须与测试一致')
const en=new Set(),zh=new Set()
for(const pairs of Object.values(window.kidData.examples))
  for(let i=0;i<pairs.length;i+=2){en.add(pairs[i]);zh.add(pairs[i+1])}
assert.equal(en.size,1227);assert.equal(zh.size,1227)
for(const [prefix,store,set] of [['sent','__sentAudio',en],['sentzh','__sentZhAudio',zh]]){
  const seen=new Map()
  for(let i=0;i<32;i++){
    delete window[store]
    require(`../audio-gb/${prefix}-${String(i).padStart(2,'0')}.js`)
    for(const [text,b64] of Object.entries(window[store])){
      assert.equal(shardOf(text),i,`分包错位 ${text}`)
      assert(!seen.has(text),`重复 ${text}`);seen.set(text,b64)
      const buf=Buffer.from(b64,'base64')
      assert(buf.length>800,`音频过小 ${text} ${buf.length}`)
      assert(buf[0]===0x49&&buf[1]===0x44&&buf[2]===0x33||buf[0]===0xff,`非mp3 ${text}`)
    }
  }
  assert.deepEqual([...seen.keys()].sort(),[...set].sort(),prefix+' 覆盖须与例句全集一致')
}
// 路由守卫：例句优先预生成音频；整句不走有道；慢读速率判断不再写错
assert(library.includes('window.sentenceAudio(text,lang)'),'例句须走预生成音频')
assert(!library.includes("dataset.rate==='.57'"),'慢读速率判断旧bug不得恢复')
assert(library.includes('rate<.7'),'慢读速率判断')
assert(app.includes('isSentenceLike(text)'),'整句兜底守卫')
assert(!/dictvoice[^']*sentence/.test(app))
console.log('sentence-audio-regression ok: en',en.size,'zh',zh.size)
