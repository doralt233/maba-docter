import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ARTICLES, getArticleById } from './data/articles';
import { ARTICLE_TRANSLATIONS } from './data/translations';
import type {
  ActiveTab,
  JumpTarget,
  Paragraph,
  ReaderSettings,
  TextSegment,
  VocabItem,
} from './types/article';
import type { SelectionTranslationResult } from './types/translation';
import {
  hasSeenOnboarding,
  loadProgress,
  loadSettings,
  loadVocab,
  markOnboardingSeen,
  saveProgress,
  saveSettings,
  saveVocab,
} from './utils/storage';
import {
  exitNativeApp,
  registerAndroidBackHandler,
  syncStatusBarTheme,
} from './utils/nativeBridge';
import { getParagraphPlainText } from './utils/segmentBuilder';
import {
  matchSelectionToTranslations,
  type RawSelectionContext,
} from './utils/translationMatcher';
import type { SearchHit } from './utils/searchEngine';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { ArticleReader } from './components/ArticleReader';
import { AnnotationSheet } from './components/AnnotationSheet';
import { TranslationSheet } from './components/TranslationSheet';
import { SettingsSheet } from './components/SettingsSheet';
import { SplashScreen } from './components/SplashScreen';
import { OnboardingGuide } from './components/OnboardingGuide';
import { TocView } from './components/TocView';
import { ExamView } from './components/ExamView';
import { SearchView } from './components/SearchView';
import { VocabView } from './components/VocabView';

export default function App() {
  const [settings, setSettings] = useState<ReaderSettings>(() => loadSettings());
  const [progress, setProgress] = useState(() => loadProgress(ARTICLES[0].id));
  const [vocab, setVocab] = useState<VocabItem[]>(() => loadVocab());

  const [showSplash, setShowSplash] = useState(() => {
    try {
      return sessionStorage.getItem('yiguwen_splash_seen') !== '1';
    } catch {
      return true;
    }
  });
  const [showOnboarding, setShowOnboarding] = useState(() => {
    // 如果已跳过开屏且未看过首次引导，则直接展示引导
    try {
      const splashAlreadySeen = sessionStorage.getItem('yiguwen_splash_seen') === '1';
      return splashAlreadySeen && !hasSeenOnboarding();
    } catch {
      return false;
    }
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>('reader');
  const [tapSelect, setTapSelect] = useState(false);
  useEffect(() => { if (activeTab !== 'reader') setTapSelect(false); }, [activeTab]);
  const [selectedExamPaperId, setSelectedExamPaperId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedTerm, setSelectedTerm] = useState<{
    paragraph: Paragraph;
    segment: TextSegment;
  } | null>(null);
  const [translationResult, setTranslationResult] =
    useState<SelectionTranslationResult | null>(null);
  const [jumpTarget, setJumpTarget] = useState<JumpTarget | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const lastBackPressRef = useRef<number>(0);
  const scrollSaveTimerRef = useRef<number | null>(null);

  const currentArticle = useMemo(
    () => getArticleById(progress.currentArticleId),
    [progress.currentArticleId]
  );

  const savedKeys = useMemo(() => new Set(vocab.map((v) => v.key)), [vocab]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 2000);
  }, []);

  // 应用主题属性并同步安卓系统状态栏
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    saveSettings(settings);
    void syncStatusBarTheme(settings.theme);
  }, [settings]);

  useEffect(() => {
    saveVocab(vocab);
  }, [vocab]);

  const updateSettings = useCallback((patch: Partial<ReaderSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleScriptMode = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      scriptMode: prev.scriptMode === 'sc' ? 'tc' : 'sc',
    }));
  }, []);

  const handleSelectArticle = useCallback((articleId: string) => {
    setProgress((prev) => {
      const next = { ...prev, currentArticleId: articleId };
      saveProgress(next);
      return next;
    });
    setActiveTab('reader');
  }, []);

  const handleScrollSave = useCallback((articleId: string, scrollTop: number) => {
    if (scrollSaveTimerRef.current) {
      window.clearTimeout(scrollSaveTimerRef.current);
    }
    scrollSaveTimerRef.current = window.setTimeout(() => {
      setProgress((prev) => {
        const next = {
          ...prev,
          scrollPositions: { ...prev.scrollPositions, [articleId]: Math.round(scrollTop) },
        };
        saveProgress(next);
        return next;
      });
    }, 250);
  }, []);

  const handleJumpToHit = useCallback((hit: SearchHit, query: string) => {
    setProgress((prev) => {
      const next = { ...prev, currentArticleId: hit.articleId };
      saveProgress(next);
      return next;
    });
    setActiveTab('reader');
    setJumpTarget({
      articleId: hit.articleId,
      paragraphId: hit.paragraphId,
      segmentId: hit.segmentId,
      keyword: query,
      nonce: Date.now(),
    });
  }, []);

  const handleJumpToVocab = useCallback((item: VocabItem) => {
    setProgress((prev) => {
      const next = { ...prev, currentArticleId: item.articleId };
      saveProgress(next);
      return next;
    });
    setActiveTab('reader');
    setJumpTarget({
      articleId: item.articleId,
      paragraphId: item.paragraphId,
      segmentId: item.segmentId,
      nonce: Date.now(),
    });
  }, []);

  const selectedTermKey = selectedTerm
    ? `${currentArticle.id}:${selectedTerm.paragraph.id}:${selectedTerm.segment.id}`
    : null;

  const handleToggleVocabForSelected = useCallback(() => {
    if (!selectedTerm || !selectedTerm.segment.annotation || !selectedTermKey) return;

    setVocab((prev) => {
      if (prev.some((v) => v.key === selectedTermKey)) {
        showToast('已移出生词本');
        return prev.filter((v) => v.key !== selectedTermKey);
      }
      const plain = getParagraphPlainText(selectedTerm.paragraph, 'sc');
      const idx = selectedTerm.paragraph.segments.slice(0, selectedTerm.paragraph.segments.indexOf(selectedTerm.segment))
        .reduce((n, seg) => n + seg.sc.length, 0);
      const start = Math.max(0, idx - 8);
      const end = Math.min(plain.length, idx + selectedTerm.segment.sc.length + 12);
      const snippet = (start > 0 ? '…' : '') + plain.slice(start, end) + (end < plain.length ? '…' : '');

      const newItem: VocabItem = {
        key: selectedTermKey,
        articleId: currentArticle.id,
        articleTitleSc: currentArticle.titleSc,
        articleTitleTc: currentArticle.titleTc,
        paragraphId: selectedTerm.paragraph.id,
        segmentId: selectedTerm.segment.id,
        sc: selectedTerm.segment.sc,
        tc: selectedTerm.segment.tc,
        annotation: selectedTerm.segment.annotation!,
        contextSc: snippet,
        addedAt: Date.now(),
      };
      showToast('已加入生词本');
      return [newItem, ...prev];
    });
  }, [selectedTerm, selectedTermKey, currentArticle, showToast]);

  const handleRemoveVocab = useCallback(
    (key: string) => {
      setVocab((prev) => prev.filter((v) => v.key !== key));
      showToast('已移出生词本');
    },
    [showToast]
  );

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
    try {
      sessionStorage.setItem('yiguwen_splash_seen', '1');
    } catch {
      // ignore
    }
    if (!hasSeenOnboarding()) {
      setShowOnboarding(true);
    }
  }, []);

  const handleFinishOnboarding = useCallback(() => {
    markOnboardingSeen();
    setShowOnboarding(false);
  }, []);

  const handleRequestTranslate = useCallback(
    (selection: RawSelectionContext) => {
      const articleTrans = ARTICLE_TRANSLATIONS[currentArticle.id];
      if (!articleTrans) {
        showToast('暂未匹配到该段落译文');
        return;
      }
      const matched = matchSelectionToTranslations(
        currentArticle,
        ARTICLES,
        articleTrans,
        selection
      );
      if (!matched) {
        showToast('未匹配到对应译文，请重新划选正文');
        return;
      }
      setSelectedTerm(null);
      setTranslationResult(matched);
    },
    [currentArticle, showToast]
  );

  // 安卓物理/手势返回键优先级控制
  useEffect(() => {
    return registerAndroidBackHandler(() => {
      if (showOnboarding) {
        handleFinishOnboarding();
        return;
      }
      if (translationResult) {
        setTranslationResult(null);
        return;
      }
      if (selectedTerm) {
        setSelectedTerm(null);
        return;
      }
      if (settingsOpen) {
        setSettingsOpen(false);
        return;
      }
      if (tapSelect) {
        setTapSelect(false);
        return;
      }
      if (activeTab === 'exams' && selectedExamPaperId) {
        setSelectedExamPaperId(null);
        return;
      }
      if (activeTab !== 'reader') {
        setActiveTab('reader');
        return;
      }
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        void exitNativeApp();
      } else {
        lastBackPressRef.current = now;
        showToast('再按一次退出应用');
      }
    });
  }, [
    showOnboarding,
    handleFinishOnboarding,
    translationResult,
    selectedTerm,
    settingsOpen,
    tapSelect,
    activeTab,
    selectedExamPaperId,
    showToast,
  ]);

  return (
    <div className="relative h-full w-full flex flex-col overflow-hidden">
      {activeTab === 'reader' && (
        <TopBar
          tapSelect={tapSelect}
          onToggleSelect={() => setTapSelect(prev => !prev)}
          article={currentArticle}
          settings={settings}
          onToggleScript={toggleScriptMode}
          onTogglePinyin={() => updateSettings({ showPinyin: !settings.showPinyin })}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenToc={() => setActiveTab('toc')}
        />
      )}

      <main className="flex-1 min-h-0 w-full flex flex-col overflow-hidden">
        {activeTab === 'reader' && (
          <ArticleReader
            tapSelect={tapSelect}
            onExitSelect={() => setTapSelect(false)}
            article={currentArticle}
            articles={ARTICLES}
            settings={settings}
            savedKeys={savedKeys}
            jumpTarget={jumpTarget}
            initialScrollTop={progress.scrollPositions[currentArticle.id] ?? 0}
            onSelectSegment={(paragraph, segment) => setSelectedTerm({ paragraph, segment })}
            onRequestTranslate={handleRequestTranslate}
            onSelectArticle={handleSelectArticle}
            onScrollSave={handleScrollSave}
            onJumpConsumed={() => setJumpTarget(null)}
          />
        )}

        {activeTab === 'toc' && (
          <TocView
            articles={ARTICLES}
            currentArticleId={currentArticle.id}
            scriptMode={settings.scriptMode}
            onSelectArticle={handleSelectArticle}
          />
        )}

        {activeTab === 'exams' && (
          <ExamView
            selectedPaperId={selectedExamPaperId}
            onSelectPaper={setSelectedExamPaperId}
          />
        )}

        {activeTab === 'search' && (
          <SearchView
            articles={ARTICLES}
            scriptMode={settings.scriptMode}
            onJumpToHit={handleJumpToHit}
          />
        )}

        {activeTab === 'vocab' && (
          <VocabView
            items={vocab}
            articles={ARTICLES}
            scriptMode={settings.scriptMode}
            onJumpToVocab={handleJumpToVocab}
            onRemoveVocab={handleRemoveVocab}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        vocabCount={vocab.length}
        onChangeTab={(tab) => setActiveTab(tab)}
      />

      <AnnotationSheet
        segment={selectedTerm?.segment ?? null}
        articleTitle={
          settings.scriptMode === 'tc' ? currentArticle.titleTc : currentArticle.titleSc
        }
        isSaved={Boolean(selectedTermKey && savedKeys.has(selectedTermKey))}
        onClose={() => setSelectedTerm(null)}
        onToggleSave={handleToggleVocabForSelected}
      />

      <TranslationSheet
        result={translationResult}
        articleTitle={
          settings.scriptMode === 'tc' ? currentArticle.titleTc : currentArticle.titleSc
        }
        onClose={() => setTranslationResult(null)}
      />

      <SettingsSheet
        open={settingsOpen}
        settings={settings}
        onUpdate={updateSettings}
        onReplayOnboarding={() => setShowOnboarding(true)}
        onClose={() => setSettingsOpen(false)}
      />

      <OnboardingGuide open={showOnboarding} onFinish={handleFinishOnboarding} />

      {showSplash && <SplashScreen onFinish={handleSplashFinish} />}

      {/* 轻提示 Toast */}
      {toastMsg && (
        <div
          className="fixed left-1/2 -translate-x-1/2 bottom-24 z-50 px-4 py-2 rounded-full text-xs font-sans font-medium shadow-lg pointer-events-none"
          style={{
            backgroundColor: 'rgba(30, 28, 26, 0.88)',
            color: '#FAF7F0',
          }}
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
