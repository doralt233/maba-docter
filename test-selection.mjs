import assert from 'node:assert/strict';
import { createServer } from 'vite';
const vite = await createServer({ configFile: false, server: { middlewareMode: true, watch: null }, optimizeDeps: { noDiscovery: true } });
try {
  const load = path => vite.ssrLoadModule('/src/' + path + '.ts');
  const { ARTICLES } = await load('data/articles/index');
  const { ARTICLE_TRANSLATIONS } = await load('data/translations/index');
  const { selectionGlosses } = await load('data/selectionGlosses');
  const { matchSelectionToTranslations: match } = await load('utils/translationMatcher');
  const clean = s => s.replace(/[^\p{Script=Han}]/gu, '');
  const { buildParagraphPinyinMap } = await load('utils/pinyinAnnotator');
  const { searchArticles } = await load('utils/searchEngine');
  assert.equal(searchArticles(ARTICLES, 'ruoling')[0].article.id,'suwenxu');
  assert.equal(searchArticles(ARTICLES, '間不容瞚')[0].article.id,'baoming');
  const missing = new Map();
  const samples = {};
  let splits = 0, positions = 0, annotations = 0, sentences = 0, glosses = 0;
  for (const a of ARTICLES) {
    const tr = ARTICLE_TRANSLATIONS[a.id];
    for (const p of a.paragraphs) {
      const sc = clean(p.segments.map(s => s.sc).join(''));
      const tc = clean(p.segments.map(s => s.tc).join(''));
      const syllables = script => [...buildParagraphPinyinMap(p,script).values()].flat()
        .filter(item=>clean(item.char)).map(item=>item.pinyin);
      const py = syllables('sc');
      assert.equal(py.length,sc.length);
      assert.deepEqual(syllables('tc'),py);
      const lookup = (at, n, t = sc) => match(a, ARTICLES, tr, {
        selectedText: t.slice(at, at+n), startParaId: p.id, endParaId: p.id, startCleanOffset: at, endCleanOffset: at+n,
      });
      assert.equal(tr[p.id].map(s => clean(s.src)).join(''), sc);
      let offset = 0;
      for (const seg of p.segments) {
        assert.equal([...seg.sc].length, [...seg.tc].length);
        const n = clean(seg.sc).length;
        if (seg.annotation) {
          annotations++;
          assert.equal(lookup(offset,n,tc)?.direct?.meaning,seg.annotation.meaning,seg.sc);
        }
        offset += n;
      }
      offset = 0;
      for (const [idx, sent] of tr[p.id].entries()) {
        sentences++;
        if (sent.split) {
          splits++;
          const sep = sent.split === 'clause' ? /[，；。！？]/ : sent.split === 'sentence' ? /[；。！？]/ : /；/;
          const parts = text => text.split(sep).map(clean).filter(Boolean);
          assert.equal(parts(sent.src).length,parts(sent.zh).length,sent.src);
        }
        const n = clean(sent.src).length;
        assert.equal(lookup(offset,n)?.clausePair?.zh,sent.zh,sent.src);
        for (let i = offset; i < offset+n; i++) {
          const result = lookup(i,1);
          assert.equal(result?.direct?.termSc,sc[i],p.id + ' ' + i);
          assert.ok(py[i],p.id+' '+i);
          assert.equal(result.direct.pinyin.split('/')[0].trim(),py[i],p.id+' '+sc[i]);
          assert.equal(result.contextSentences[0].sentenceIndex,idx);
          assert.deepEqual(lookup(i,1,tc)?.direct,result.direct);
          if (result.direct.badge === '结合原句') missing.set(sc[i],(missing.get(sc[i]) || 0)+1);
          positions++;
        }
        offset += n;
      }
      for (const [word, zh] of Object.entries(selectionGlosses[p.id] || {})) {
        const i = sc.indexOf(word);
        assert.ok(i >= 0,word);
        assert.equal(lookup(i,word.length,tc)?.clausePair?.zh,zh,word);
        glosses++;
      }
      samples[p.id] = (word,i=0,n=1) => {
        const at = sc.indexOf(word);
        assert.ok(at>=0,word);
        return lookup(at+i,n);
      };
    }
  }
  const cases = [
    ['b1','在齐',1,'qí'],['b6','八减之齐',3,'jì'],['h1','壮容',0,'zhuàng','壮年'],
    ['h1','七八壮',2,'zhuàng','艾灸'],['h2','县吏',0,'xiàn'],['h3','县车边',0,'xuán'],
    ['d2','市有先死者则市',0,'shì','集市'],['d2','市有先死者则市',6,'shì','购买'],
    ['d3','参差',1,'cī'],['h1','行差',1,'chài'],['d1','浅深之差',3,'chā'],
    ['s2','余宗族',0,'yú','我'],['s2','向余',1,'yú','超过'],['q1','被发',1,'fà'],
    ['b2','而何怪',0,'ér','你'],['h2','数为易汤',0,'shuò'],['h2','数为易汤',3,'tāng','水'],
    ['b2','必间间',2,'jiàn','减轻'],['b8','病病疾多',1,'bìng','担忧'],['h2','昕卒头眩',1,'cù'],
  ];
  for (const [id, word, i, py, meaning] of cases) {
    const {direct} = samples[id](word,i);
    assert.equal(direct.pinyin,py,word);
    if (meaning) assert.ok(direct.meaning.includes(meaning),word+direct.meaning);
  }
  assert.equal(samples.h2('县吏',0,2).direct.charBreakdown[0].pinyin,'xiàn');
  assert.equal(samples.b8('病疾多而医',0,5).mode,'phrase');
  assert.equal(samples.q1('又坏户公觉',0,5).mode,'multi');
  console.log({splits, positions, annotations, sentences, glosses, missing:missing.size, missingPositions:[...missing.values()].reduce((a,b)=>a+b,0)});
  assert.equal(missing.size,0);
  const {refreshVocab} = await load('utils/storage');
  assert.equal(samples.sx2('藏之').direct.pinyin,'cáng');
  assert.equal(samples.sx3('华公').direct.pinyin,'huà');
  assert.equal(samples.bm3('夫人生').direct.pinyin,'fú');
  assert.equal(samples.bm5('和之者').direct.pinyin,'hè');
  const oldItem = {articleId:'huatuozhuan', paragraphId:'h1', segmentId:'h1-s8',sc:'行差', addedAt:123};
  const updated = refreshVocab(oldItem);
  assert.equal(updated.annotation.pinyin,'xíng chài');
  assert.equal(updated.segmentId,'h1-s10');
  assert.equal(updated.addedAt,123);
  assert.deepEqual(refreshVocab(updated),updated);
  assert.equal(samples.q1('坏大门及寝门而入',0,7).clausePair.exact,false);
  assert.equal(samples.q1('公惧',0,2).clausePair.zh,'晋景公十分恐惧');
  assert.equal(samples.q1('入于室',0,3).clausePair.zh,'躲进内室');
} finally { await vite.close(); }
