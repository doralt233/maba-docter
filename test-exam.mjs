import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({ configFile:false, server:{middlewareMode:true,watch:null}, optimizeDeps:{noDiscovery:true} })
const load = path => server.ssrLoadModule('/src/' + path + '.ts')
const clean = text => text.replace(/[^\p{Script=Han}]/gu, '')
try {
  const { EXAM_PAPERS } = await load('data/exams/index')
  const { ARTICLES } = await load('data/articles/index')
  const { bank, labels, poolFor, randomPaper, sample, sources, statsFor } = await load('utils/exam')
  const texts = new Map(ARTICLES.map(a => ['《'+a.titleSc+'》',
    clean(a.paragraphs.flatMap(p => p.segments.map(s => s.sc)).join(''))]))
  assert.equal(bank.length,171)
  assert.equal(new Set(bank.map(x=>x.q.id)).size, bank.length)
  assert.equal(new Set(bank.map(x=>x.q.stem.trim())).size,bank.length)
  const keys = ['BCBBCCBCBC','BBCABCBABB','CBBABBABDB','DBCDDBABBB','CDACCACBDD',
    'CDDCABBDDC','BDDDDBACCB','BBBCBCDCBA','DCBADCDCBA']
  assert.equal(EXAM_PAPERS.length,keys.length)
  for (const [i,p] of EXAM_PAPERS.entries()) {
    const qs = p.sections.flatMap(s=>s.questions)
    assert.equal(qs.length,i<3?23:17)
    assert.equal(qs.reduce((n,q)=>n+q.score,0),p.totalScore)
    assert.equal(p.totalScore,100)
    assert.equal(qs.filter(q=>q.options).map(q=>q.answer).join(''),keys[i])
    const answers = Object.fromEntries(qs.map(q=>[q.id,q.answer]))
    const stats = statsFor(p,answers)
    assert.equal(stats.answered,qs.length)
    assert.equal(stats.correctChoices,10)
    assert.equal(stats.earnedScore,stats.maxChoiceScore)
  }
  for (const {q,type} of bank) {
    assert(q.stem.trim() && q.answer.trim() && q.analysis.trim() && texts.has(q.sourceTag),q.id)
    if (type==='single_choice') {
      assert.equal(q.options.map(o=>o.key).join(''),'ABCD')
      assert.equal(new Set(q.options.map(o=>o.text.trim())).size,4)
    }
    if (type==='punctuation') {
      assert.equal(clean(q.answer),clean(q.stem),q.id)
      assert.equal(statsFor(randomPaper([q.id]),{[q.id]:q.stem}).answered,0)
    }
    // 综合问答及术语名称不要求逐字出自正文。
    if (['c-q1','c-q5','c-q6','c-q23'].includes(q.id) || q.id.endsWith('-translation-1')) continue
    const quotes = q.options ? [...q.stem.matchAll(/“([^”]+)”/g)].map(m=>m[1])
      : [q.stem.replace(/^请今译：/,'').split('——')[0]]
    for (const part of quotes.flatMap(t=>t.split(/…+/))) {
      assert(texts.get(q.sourceTag).includes(clean(part)),q.id+' '+part)
    }
  }
  assert.equal(sources.length,6)
  for (const source of ['',...sources]) for (const type of ['',...Object.keys(labels)]) {
    const pool = poolFor(source,type)
    assert(pool.length>0)
    for (const limit of [5,10,20]) {
      const count = Math.min(limit,pool.length)
      const ids = sample(pool,count)
      assert.equal(new Set(ids).size,count)
      assert.equal(statsFor(randomPaper(ids),{}).count,count)
      assert(ids.every(id=>pool.some(x=>x.q.id===id)))
    }
  }
  assert.throws(()=>sample(bank,bank.length+1))
  assert.equal(randomPaper(['missing']),null)
  assert.equal(randomPaper([bank[0].q.id,bank[0].q.id]),null)
  console.log('9 套卷、171 题、原文对照、随机抽题与计分检查通过')
} finally {
  await server.close()
}
