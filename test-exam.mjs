import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({ configFile:false, server:{middlewareMode:true,watch:null}, optimizeDeps:{noDiscovery:true} })
const load = path => server.ssrLoadModule('/src/' + path + '.ts')
const clean = text => text.replace(/[^\p{Script=Han}]/gu, '')
try {
  const { EXAM_PAPERS } = await load('data/exams/index')
  const { ARTICLES } = await load('data/articles/index')
  const {
    bank,
    bankById,
    labels,
    poolFor,
    randomPaper,
    sample,
    sources,
    statsFor,
    recordWrongQuestion,
    addManualWrongQuestion,
    removeWrongQuestion,
    toggleWrongQuestion,
    collectWrongChoices,
  } = await load('utils/exam')
  const texts = new Map(ARTICLES.map(a => ['《'+a.titleSc+'》',
    clean(a.paragraphs.flatMap(p => p.segments.map(s => s.sc)).join(''))]))
  assert.equal(bank.length,305)
  assert.equal(new Set(bank.map(x=>x.q.id)).size, bank.length)
  assert.equal(new Set(bank.map(x=>x.q.stem.trim())).size,bank.length)
  const keys = ['BCBBCCBCBC','BBCABCBABB','CBBABBABDB','DBCDDBABBB','CDACCACBDD',
    'CDDCABBDDC','BDDDDBACCB','BBBCBCDCBA','DCBADCDCBA','BDACBADCAB','CADBACDBAC','ACDDAAACCCDCACBBDDACDBAADBBDBBCAAEBDDBBBBBDABDABABBDCCBE']
  assert.equal(EXAM_PAPERS.length,keys.length)
  for (const [i,p] of EXAM_PAPERS.entries()) {
    const qs = p.sections.flatMap(s=>s.questions)
    assert.equal(qs.length,p.id==='gx-bank'?100:i<3?23:17)
    assert.equal(qs.reduce((n,q)=>n+q.score,0),p.totalScore)
    assert.equal(p.totalScore,100)
    assert.equal(qs.filter(q=>q.options).map(q=>q.answer).join(''),keys[i])
    const answers = Object.fromEntries(qs.map(q=>[q.id,q.answer]))
    const stats = statsFor(p,answers)
    assert.equal(stats.answered,qs.length)
    assert.equal(stats.correctChoices,keys[i].length)
    assert.equal(stats.earnedScore,stats.maxChoiceScore)
  }
  for (const {q,type} of bank) {
    assert(q.stem.trim() && q.answer.trim() && q.analysis.trim() && (q.origins?.length || texts.has(q.sourceTag)),q.id)
    if (type==='single_choice') {
      assert.equal(q.options.map(o=>o.key).join(''),q.options.length===5?'ABCDE':'ABCD')
      assert.equal(new Set(q.options.map(o=>o.text.trim())).size,q.options.length)
      assert(q.options.some(o=>o.key===q.answer))
    }
    if (q.origins) continue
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
  assert.equal(texts.size,8)
  assert.equal(poolFor('','','gx').length,100)
  assert.equal(poolFor('','','frequent').length,26)
  assert.equal(bank.filter(x=>x.q.options?.length===5).length,23)
  assert.equal(bankById.get('gx-035').q.answer,'B')
  assert.equal(bankById.get('gx-085').q.sourceTag,'《伤寒杂病论序》')
  assert.equal(bankById.get('gx-092').q.sourceTag,'《扁鹊传》')
  for (const source of ['',...sources]) for (const type of ['',...Object.keys(labels)]) {
    const pool = poolFor(source,type)
    if (!pool.length) continue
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

  // 错题本核心逻辑检查
  const sampleChoice = bank.find(x => x.type === 'single_choice')
  const sampleSubjective = bank.find(x => x.type !== 'single_choice')
  assert(sampleChoice && sampleSubjective && bankById.has(sampleChoice.q.id))
  const wrongKey = sampleChoice.q.options.find(o => o.key !== sampleChoice.q.answer).key
  let wb = []
  wb = recordWrongQuestion(wb, sampleChoice.q.id, wrongKey, 1000)
  assert.equal(wb.length, 1)
  assert.equal(wb[0].source, 'auto')
  assert.equal(wb[0].wrongCount, 1)
  assert.equal(wb[0].lastWrongAnswer, wrongKey)
  wb = recordWrongQuestion(wb, sampleChoice.q.id, wrongKey, 2000)
  assert.equal(wb.length, 1)
  assert.equal(wb[0].wrongCount, 2)
  const toggledAdd = toggleWrongQuestion(wb, sampleSubjective.q.id, '我的草稿', 3000)
  assert.equal(toggledAdd.added, true)
  assert.equal(toggledAdd.entries.length, 2)
  assert.equal(toggledAdd.entries[0].source, 'manual')
  assert.equal(toggledAdd.entries[0].wrongCount, 0)
  const toggledDel = toggleWrongQuestion(toggledAdd.entries, sampleSubjective.q.id, undefined, 4000)
  assert.equal(toggledDel.added, false)
  assert.equal(toggledDel.entries.length, 1)
  const dupManual = addManualWrongQuestion(toggledDel.entries, sampleChoice.q.id, undefined, 5000)
  assert.equal(dupManual.length, 1)
  const batchPaper = EXAM_PAPERS[0]
  const batchQuestions = batchPaper.sections.flatMap(s => s.questions)
  const batchChoices = batchQuestions.filter(q => q.options)
  const batchAnswers = {
    [batchChoices[0].id]: batchChoices[0].options.find(o => o.key !== batchChoices[0].answer).key,
    [batchChoices[1].id]: batchChoices[1].answer,
  }
  const batchRes = collectWrongChoices([], batchQuestions, batchAnswers, 6000)
  assert.equal(batchRes.addedCount, 1)
  assert.equal(batchRes.entries.length, 1)
  assert.equal(batchRes.entries[0].questionId, batchChoices[0].id)
  assert.equal(removeWrongQuestion(batchRes.entries, batchChoices[0].id).length, 0)
  assert.equal(recordWrongQuestion([], 'non-existent-id', 'A', 7000).length, 0)

  const {
    APP_VERSION,
    compareVersions,
    normalizeVersion,
    shouldPromptUpdate,
  } = await load('utils/updateChecker')
  assert.equal(APP_VERSION, 'v1.0.7')
  assert.equal(normalizeVersion('1.0.8'), 'v1.0.8')
  assert.equal(normalizeVersion('V1.2.0'), 'v1.2.0')
  assert.equal(compareVersions('v1.0.8', 'v1.0.7'), 1)
  assert.equal(compareVersions('v1.0.10', 'v1.0.9'), 1)
  assert.equal(compareVersions('v1.0.7', '1.0.7'), 0)
  assert.equal(compareVersions('v1.0.6', 'v1.0.7'), -1)
  // 自动检测：跳过某版本后不再提示，出现更高版本重新提示
  assert.equal(shouldPromptUpdate('v1.0.8', 'v1.0.7', null, 'auto'), true)
  assert.equal(shouldPromptUpdate('v1.0.8', 'v1.0.7', 'v1.0.8', 'auto'), false)
  assert.equal(shouldPromptUpdate('v1.0.9', 'v1.0.7', 'v1.0.8', 'auto'), true)
  assert.equal(shouldPromptUpdate('v1.0.7', 'v1.0.7', null, 'auto'), false)
  // 手动检测：即使曾跳过仍展示新版本供用户决定
  assert.equal(shouldPromptUpdate('v1.0.8', 'v1.0.7', 'v1.0.8', 'manual'), true)
  assert.equal(shouldPromptUpdate('v1.0.7', 'v1.0.7', null, 'manual'), false)

  console.log('11 套卷及广西题库、305 题、原文对照、随机抽题、计分、错题本与更新检测检查通过')
} finally {
  await server.close()
}
