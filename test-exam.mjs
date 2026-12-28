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
  assert.equal(bank.length,451)
  assert.equal(new Set(bank.map(x=>x.q.id)).size, bank.length)
  assert.equal(new Set(bank.map(x=>x.q.stem.trim())).size,bank.length)
  const keys = ['BCBBCCBCBC','BBCABCBABB','CBBABBABDB','DBCDDBABBB','CDACCACBDD',
    'CDDCABBDDC','BDDDDBACCB','BBBCBCDCBA','DCBADCDCBA','BDACBADCAB','CADBACDBAC','BCADCADBCA',
    'ACDDAAACCCDCACBBDDACDBAADBBDBBCAAEBDDBBBBBDABDABABBDCCBE',
    'AAAACCBCDA','BBAADADBDD',
    'DACCDBADCB','CADCBACDBB','DDABBBDCAB']
  assert.equal(EXAM_PAPERS.length,keys.length)
  for (const [i,p] of EXAM_PAPERS.entries()) {
    const qs = p.sections.flatMap(s=>s.questions)
    const expectedLen =
      p.id==='gx-bank'?100:
      p.id==='gx-sim-a'?30:
      p.id==='gx-sim-b'?24:
      ['gx-sim-1','gx-sim-2','gx-sim-3'].includes(p.id)?25:
      i<3?23:17
    assert.equal(qs.length,expectedLen)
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
  assert.equal(texts.size,9)
  assert.equal(poolFor('','','gx').length,229)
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
    buildApkCandidateUrls,
    compareVersions,
    getDownloadSourceLabel,
    normalizeSha256,
    normalizeVersion,
    parseStaticManifest,
    shouldPromptUpdate,
  } = await load('utils/updateChecker')
  assert.equal(APP_VERSION, 'v1.1.7')

  // 医古文期末知识点总表与长句题目原句译文校验
  const {
    YIGUWEN_KNOWLEDGE_CATEGORIES,
    YIGUWEN_KNOWLEDGE_ITEMS,
  } = await load('data/yiguwenKnowledge')
  const { getQuestionTranslation } = await load('data/exams/translations')
  assert.equal(YIGUWEN_KNOWLEDGE_CATEGORIES.length, 9)
  assert.ok(YIGUWEN_KNOWLEDGE_ITEMS.length >= 60)
  assert.equal(
    new Set(YIGUWEN_KNOWLEDGE_ITEMS.map((item) => item.id)).size,
    YIGUWEN_KNOWLEDGE_ITEMS.length
  )
  for (const item of YIGUWEN_KNOWLEDGE_ITEMS) {
    assert.ok(item.term.trim().length > 0)
    assert.ok(item.keyPoint.trim().length > 0)
  }
  let translatedQuestions = 0
  for (const { q, type } of bank) {
    const zh = getQuestionTranslation(q, type)
    if (type === 'translation') {
      assert.equal(zh, undefined, `translation question should not duplicate: ${q.id}`)
    } else if (type === 'punctuation' || type === 'reading') {
      assert.ok(zh && zh.length >= 15, `missing full translation for ${q.id}`)
      translatedQuestions++
    } else if (zh) {
      translatedQuestions++
    }
  }
  assert.ok(translatedQuestions >= 110, `expected >=110 translated questions, got ${translatedQuestions}`)
  assert.equal(normalizeSha256('A'.repeat(64)), 'a'.repeat(64))
  assert.equal(normalizeSha256('invalid-hash'), undefined)
  const sampleSha = '0123456789abcdef'.repeat(4)
  const parsedWithMirrors = parseStaticManifest({
    version: '1.1.3',
    apkUrl: 'https://github.com/doralt233/manba-doctor/releases/download/v1.1.3/app.apk',
    apkMirrors: ['https://edgeone.gh-proxy.org/', 'https://gh-proxy.org/'],
    apkSha256: sampleSha.toUpperCase(),
  })
  assert.equal(parsedWithMirrors?.apkSha256, sampleSha)
  assert.equal(parsedWithMirrors?.apkMirrors?.length, 2)
  const candidateUrls = buildApkCandidateUrls(parsedWithMirrors?.apkUrl, parsedWithMirrors?.apkMirrors)
  assert.equal(candidateUrls.length, 3)
  assert.equal(candidateUrls[0], 'https://edgeone.gh-proxy.org/https://github.com/doralt233/manba-doctor/releases/download/v1.1.3/app.apk')
  assert.equal(candidateUrls[2], 'https://github.com/doralt233/manba-doctor/releases/download/v1.1.3/app.apk')
  assert.equal(buildApkCandidateUrls('https://github.com/doralt233/manba-doctor/releases/download/v1.1.3/app.apk').length, 5)
  assert.equal(getDownloadSourceLabel(candidateUrls[0]), '加速线路 (EdgeOne)')
  assert.equal(getDownloadSourceLabel(candidateUrls[2]), 'GitHub 官方直连')
  assert.equal(normalizeVersion('1.0.9'), 'v1.0.9')
  assert.equal(normalizeVersion('V1.2.0'), 'v1.2.0')
  assert.equal(compareVersions('v1.0.9', 'v1.0.8'), 1)
  assert.equal(compareVersions('v1.0.10', 'v1.0.9'), 1)
  assert.equal(compareVersions('v1.0.8', '1.0.8'), 0)
  assert.equal(compareVersions('v1.0.7', 'v1.0.8'), -1)
  // 静态 version.json 解析校验
  const parsedManifest = parseStaticManifest({
    version: '1.0.9',
    name: '测试版',
    body: '更新日志',
    apkUrl: 'https://example.com/app.apk',
  })
  assert.equal(parsedManifest?.version, 'v1.0.9')
  assert.equal(parsedManifest?.apkUrl, 'https://example.com/app.apk')
  assert.equal(parseStaticManifest({}), null)
  // 自动检测：跳过某版本后不再提示，出现更高版本重新提示
  assert.equal(shouldPromptUpdate('v1.0.9', 'v1.0.8', null, 'auto'), true)
  assert.equal(shouldPromptUpdate('v1.0.9', 'v1.0.8', 'v1.0.9', 'auto'), false)
  assert.equal(shouldPromptUpdate('v1.0.10', 'v1.0.8', 'v1.0.9', 'auto'), true)
  assert.equal(shouldPromptUpdate('v1.0.8', 'v1.0.8', null, 'auto'), false)
  // 手动检测：即使曾跳过仍展示新版本供用户决定
  assert.equal(shouldPromptUpdate('v1.0.9', 'v1.0.8', 'v1.0.9', 'manual'), true)
  assert.equal(shouldPromptUpdate('v1.0.8', 'v1.0.8', null, 'manual'), false)

  // 中基备考题库与知识库校验
  const {
    ZHONGJI_CHAPTERS,
    ZHONGJI_FLASHCARDS,
    ZHONGJI_QUICK_TABLES,
    ZHONGJI_MATCH_PAIRS,
    ZHONGJI_QUIZ_QUESTIONS,
    ZHONGJI_FILL_BLANKS,
    ZHONGJI_MOCK_PAPERS,
  } = await load('data/zhongji/index')
  const { searchZhongjiAll, checkFillBlankAnswer } = await load('utils/zhongjiSearch')
  const {
    bumpZhongjiDailyStat,
    computeDaysUntilExam,
    computeStudyStreak,
    recordZhongjiMockResult,
  } = await load('utils/zhongjiStorage')

  assert.equal(ZHONGJI_CHAPTERS.length, 10)
  assert.equal(ZHONGJI_FLASHCARDS.length, 50)
  assert.equal(ZHONGJI_QUICK_TABLES.length, 6)
  assert.equal(ZHONGJI_MATCH_PAIRS.length, 32)
  assert.equal(ZHONGJI_QUIZ_QUESTIONS.length, 120)
  assert.equal(ZHONGJI_FILL_BLANKS.length, 40)
  assert.equal(ZHONGJI_MOCK_PAPERS.length, 10)
  assert.equal(new Set(ZHONGJI_QUIZ_QUESTIONS.map(q => q.id)).size, 120)
  assert.equal(new Set(ZHONGJI_FILL_BLANKS.map(f => f.id)).size, 40)
  for (const fc of ZHONGJI_FLASHCARDS) {
    assert(ZHONGJI_CHAPTERS.some(c => c.id === fc.chapterId), fc.id)
    assert(fc.question.trim() && fc.answer.trim() && fc.keywords.length > 0, fc.id)
  }
  const qById = new Map(ZHONGJI_QUIZ_QUESTIONS.map(q => [q.id, q]))
  const fById = new Map(ZHONGJI_FILL_BLANKS.map(f => [f.id, f]))
  for (const q of ZHONGJI_QUIZ_QUESTIONS) {
    assert(ZHONGJI_CHAPTERS.some(c => c.id === q.chapterId), q.id)
    assert(q.stem.trim() && q.answer.trim() && q.analysis.trim(), q.id)
    for (const ch of q.answer) {
      assert(q.options.some(o => o.key === ch), q.id + ' answer ' + ch)
    }
  }
  for (const fb of ZHONGJI_FILL_BLANKS) {
    assert(ZHONGJI_CHAPTERS.some(c => c.id === fb.chapterId), fb.id)
    assert(checkFillBlankAnswer(fb, fb.answer), fb.id)
  }
  // 校验 10 套 40 分模拟卷分值构成：单选 6*1 + 多选 3*2 + 填空 4*1 + 主观 24 = 40
  for (const paper of ZHONGJI_MOCK_PAPERS) {
    assert.equal(paper.singleIds.length, 6, paper.id)
    assert.equal(paper.multiIds.length, 3, paper.id)
    assert.equal(paper.fillIds.length, 4, paper.id)
    for (const id of [...paper.singleIds, ...paper.multiIds]) assert(qById.has(id), id)
    for (const id of paper.fillIds) assert(fById.has(id), id)
    const subjTotal = paper.subjectives.reduce((sum, s) => sum + s.maxScore, 0)
    assert.equal(6 + 6 + 4 + subjTotal, 40, paper.id)
  }
  // 全库搜索、倒计时、每日看板与模考记录校验
  assert(searchZhongjiAll('壮水之主').length > 0)
  assert(searchZhongjiAll('奇恒之腑').length > 0)
  assert.equal(computeDaysUntilExam('2026-12-20', new Date(2026, 11, 16)), 4)
  let daily = { days: {} }
  daily = bumpZhongjiDailyStat(daily, 'cards', 3, '2026-12-15')
  daily = bumpZhongjiDailyStat(daily, 'quizzes', 5, '2026-12-16')
  assert.equal(computeStudyStreak(daily, new Date(2026, 11, 16)), 2)
  let mockRecs = {}
  mockRecs = recordZhongjiMockResult(mockRecs, 'mock-zj-ch0', 30)
  mockRecs = recordZhongjiMockResult(mockRecs, 'mock-zj-ch0', 36)
  assert.equal(mockRecs['mock-zj-ch0'].bestScore, 36)
  assert.equal(mockRecs['mock-zj-ch0'].attempts, 2)

  const {session, max, compose, standard, choices, correct, bank:studyBank} = await load('utils/study')
  const {outlines} = await load('data/readingMap')
  const {recall} = await load('data/zhongji/recall')
  for(const a of ARTICLES)assert.equal(outlines[a.id].length,a.paragraphs.length,a.titleSc)
  for(const ch of ZHONGJI_CHAPTERS)assert.equal(recall[ch.order].length,ch.points.length,ch.title)
  assert.equal(new Set(studyBank.map(q=>q.id)).size,200)
  const full=compose([],standard)
  assert.equal(full.length,57)
  assert.equal(new Set(full.map(q=>q.id)).size,57)
  assert.equal(full.reduce((s,q)=>s+max(q),0),100)
  assert(compose(['zj-ch2'],standard).every(q=>q.chapterId==='zj-ch2'))
  const round=session('测验','random',choices,0,true)
  round.values[choices[0].id]='A'
  assert.deepEqual(session('测验','random',choices,0,true).values,{})
  for(const q of choices){
    const order=round.order[q.id]
    assert.equal(order.split('').sort().join(''),q.options.map(o=>o.key).join(''))
    assert(correct(q,order.split('').filter(k=>q.answer.includes(k)).sort().join('')))
  }
  assert.equal(choices.filter(q=>q.source==='校内资料改编').length,30)
  assert(searchZhongjiAll('足少阴肾经').some(h=>h.kind==='table'))
  console.log('医古文 9 篇/451 题、中基 10 关/50 闪卡/6 表/32 配对/120 选择题/40 填空/10 套 40 分模考、全库搜索与静态更新检测全部通过')
} finally {
  await server.close()
}
