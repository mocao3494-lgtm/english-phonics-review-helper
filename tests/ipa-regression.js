const assert=require('node:assert/strict')
const fs=require('node:fs')
global.window={}
for(const name of ['master-plan-20261115-35','next-stage-plan','learned-vocabulary','mastery-baseline','kids-data','course-ipa'])require('../'+name+'.js')
const app=fs.readFileSync(__dirname+'/../app.js','utf8')
const library=fs.readFileSync(__dirname+'/../library.js','utf8')
const extract=name=>{const i=app.indexOf('const '+name+'=');let j=app.indexOf('=',i)+1,depth=0,quote='',esc=false;for(let k=j;k<app.length;k++){const c=app[k];if(quote){if(esc)esc=false;else if(c==='\\')esc=true;else if(c===quote)quote='';continue}if(c==="'"||c==='"'||c==='`'){quote=c;continue}if('([{'.includes(c))depth++;if(')]}'.includes(c))depth--;if(c===';'&&depth===0)return eval('('+app.slice(j,k)+')')}throw Error(name)}
const universe=new Set([
 ...window.MASTER_DAILY_PLAN.flatMap(d=>d.words.map(w=>w.word.toLowerCase())),
 ...window.NEXT_STAGE_PLAN.flatMap(d=>d.words.map(w=>w.word.toLowerCase())),
 ...window.LEARNED_VOCABULARY.map(w=>w.word.toLowerCase()),
 ...Object.keys(window.kidData.phones),
 ...extract('BASE_REVIEW'),...Object.keys(extract('KNOWN_HISTORICAL_ERRORS')),...Object.keys(extract('WORD_INFO')),...Object.keys(extract('POS_INFO')),...(extract('PAPER_20261228').map(w=>w.toLowerCase())),...Object.values(extract('HISTORICAL_DICTATION_ITEMS')).flat().map(x=>(typeof x==='string'?x:x.word).toLowerCase()),...Object.keys(extract('COURSE_IPA_FALLBACK')),...Object.keys(extract('MANUAL_IPA_VARIANTS')),
 ...['level0','level1','level2'].flatMap(level=>window.MASTERY_BASELINE[level].learned.map(w=>w.toLowerCase()))
])
const missing=[...universe].filter(w=>!window.COURSE_IPA[w]&&!window.COURSE_IPA[w.replace(/[!?]+$/,'')])
assert.deepEqual(missing,[],'missing local IPA: '+missing.join(','))
assert.equal(window.COURSE_IPA.phrase,'/freɪz/')
assert.equal(window.COURSE_IPA.vacuum,'/ˈvækjuːm/')
assert.equal(window.COURSE_IPA.bowl,'/bəʊl/')
assert.equal(window.COURSE_IPA.documentary,'/ˌdɒkjəˈment(ə)ri/')
assert.equal(window.COURSE_IPA.lives,'/lɪvz/')
assert.equal(window.COURSE_IPA.hero,'/ˈhɪərəʊ/')
assert.equal(window.COURSE_IPA.carnivores,'/ˈkɑːnɪvɔːz/')
assert.equal(window.COURSE_IPA.herbivores,'/ˈhɜːbɪvɔːz/')
assert.equal(window.COURSE_IPA['polar bear'],'/ˈpəʊlə ˈbeə(r)/')
const allowed=/^\/[ abdefhijklmnprstuvwzæðŋɑɒɔəɜɡɪʃʊʌʒˈˌːθ()]+\/$/
for(const [word,ipa] of Object.entries(window.COURSE_IPA)){
 assert.match(ipa,allowed,word+' '+ipa)
 assert(!/(?<!\()r\/$/.test(ipa),word+' bare final r '+ipa)
 assert(window.COURSE_POS[word]&&window.COURSE_GLOSS[word],word+' missing POS/gloss')
}
for(const row of window.LEARNED_VOCABULARY){
 const local=window.COURSE_IPA[row.word.toLowerCase()]||window.COURSE_IPA[row.word.toLowerCase().replace(/[!?]+$/,'')]
 if(local)assert.equal(row.ipa,local,row.word)
}
assert(app.includes('const candidates=[localIpa(word),own.ipa,planned.ipa,course.ipa]'))
assert(app.includes("data.ipaCacheVersion!==IPA_CACHE_VERSION"))
assert(app.includes('escapeHtml(normalizeIpa(d.ipa))'),'print sheet must normalize IPA')
assert(!app.includes("replace(/\\s+/g,'')"),'normalizeIpa must preserve phrase spaces')
assert(!library.includes('ɝ')&&!library.includes('美式分音'))
for(const name of ['kids-data.js','master-plan-20261115-35.js','next-stage-plan.js']){
 const source=fs.readFileSync(__dirname+'/../'+name,'utf8')
 assert(!/\/ɔr\/|\/tʃɚ\/|\/bɚd\/|\/gl\/|\/gr\//.test(source),name)
}
console.log('IPA OK',universe.size,'universe words',Object.keys(window.COURSE_IPA).length,'local entries')
