const assert=require('node:assert/strict')
global.window={}
for(const name of ['master-plan-20261115-35','learned-vocabulary','kids-data','kids-sounds'])require('../'+name+'.js')
const {examples,phones,chunks,hints}=window.kidData
const keys=new Set([...window.MASTER_DAILY_PLAN.flatMap(d=>d.words),...window.LEARNED_VOCABULARY].map(row=>row.word.toLowerCase()))
const counts=new Map()
for(const w of keys){
  assert(chunks[w]&&phones[w]&&hints[w]&&examples[w],w)
  assert.equal(examples[w].length,4)
  for(const i of [0,2]){
    const sentence=examples[w][i].toLowerCase()
    assert.match(examples[w][i+1],/[\u4e00-\u9fff]/)
    assert(!sentence.includes('@')&&!sentence.includes('undefined'),w)
    assert(sentence.includes(w)||(['make bed','clean bedroom'].includes(w)&&w.split(' ').every(x=>sentence.includes(x))),w)
    const key=sentence.replace(w,'__')
    counts.set(key,(counts.get(key)||0)+1)
  }
}
for(const [w,segments] of Object.entries(chunks)){
  assert.equal(segments.map(([g])=>g==='/'?' ':g).join(''),w)
  assert.deepEqual(segments.flatMap(([,s])=>s.split(' ')),phones[w],w)
  for(const code of phones[w])if(code!=='/'){
    const clip=Buffer.from(window.kidSounds[code],'base64')
    assert(clip.length>1024&&clip.toString('ascii',0,4)==='RIFF',code)
  }
}
for(const [w,c] of Object.entries({above:'ax b ah v',medicine:'m eh d ax s ih n',opposite:'aa p ax z ih t',come:'k ah m',love:'l ah v',clown:'k l aw n',show:'sh ow',island:'ay l ax n d'})){
  assert.equal(phones[w].join(' '),c)
  assert(!/Magic e|读长音/.test(hints[w]))
}
assert(keys.size>=565)
assert(Math.max(...counts.values())<=10)
console.log('phonics OK',keys.size,'entries,',keys.size*2,'examples')
