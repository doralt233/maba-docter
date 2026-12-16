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
import { UpdateModal } from './components/UpdateModal';
import { SplashScreen } from './components/SplashScreen';
import { OnboardingGuide } from './components/OnboardingGuide';
import { TocView } from './components/TocView';
import { ExamView } from './components/ExamView';
import { SearchView } from './components/SearchView';
import { VocabView } from './components/VocabView';
import './study.css';
import { ZhongjiApp } from './components/ZhongjiApp';
import type { SubjectMode, ZhongjiTab } from './types/zhongji';
import { loadActiveSubject, saveActiveSubject } from './utils/zhongjiStorage';
import {
  APP_VERSION,
  checkGithubUpdate,
  clearSkippedVersion,
  compareVersions,
  getSkippedVersion,
  isAutoCheckDue,
  markAutoCheckDone,
  setSkippedVersion as persistSkippedVersion,
  shouldPromptUpdate,
  type ReleaseInfo,
} from './utils/updateChecker';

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
  const [subject, setSubject] = useState<SubjectMode>(() => loadActiveSubject());
  const [onboardingSubject, setOnboardingSubject] = useState<SubjectMode | null>(() => {
    // 如果已跳过开屏且当前学科未看过首次引导，则直接展示该学科专属引导
    try {
      const splashAlreadySeen = sessionStorage.getItem('yiguwen_splash_seen') === '1';
      const active = loadActiveSubject();
      return splashAlreadySeen && !hasSeenOnboarding(active) ? active : null;
    } catch {
      return null;
    }
  });
  const showOnboarding = onboardingSubject !== null;
  const [zhongjiTab, setZhongjiTab] = useState<ZhongjiTab>('roadmap');
  const [zhongjiChapterId, setZhongjiChapterId] = useState<string | null>(null);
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
  const [updateModalRelease, setUpdateModalRelease] = useState<ReleaseInfo | null>(null);
  const [updateModalWasSkipped, setUpdateModalWasSkipped] = useState(false);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateStatusText, setUpdateStatusText] = useState<string | null>(null);
  const [skippedVersion, setSkippedVersion] = useState<string | null>(() => getSkippedVersion());

  const lastBackPressRef = useRef<number>(0);
  const scrollSaveTimerRef = useRef<number | null>(null);
  const autoCheckedRef = useRef(false);
  const progressRef = useRef(progress);
  progressRef.current = progress;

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
    const next = {
      ...progressRef.current,
      currentArticleId: articleId,
    };
    progressRef.current = next;
    saveProgress(next);
    setProgress(next);
    setActiveTab('reader');
  }, []);

  // 滚动位置仅静默写入 ref 与 localStorage，避免滑动阅读期间触发顶层 App 全树重渲染导致掉帧卡顿
  const handleScrollSave = useCallback((articleId: string, scrollTop: number) => {
    const rounded = Math.round(scrollTop);
    progressRef.current = {
      ...progressRef.current,
      scrollPositions: { ...progressRef.current.scrollPositions, [articleId]: rounded },
    };
    if (scrollSaveTimerRef.current) {
      window.clearTimeout(scrollSaveTimerRef.current);
    }
    scrollSaveTimerRef.current = window.setTimeout(() => {
      saveProgress(progressRef.current);
    }, 450);
  }, []);

  const handleJumpToHit = useCallback((hit: SearchHit, query: string) => {
    const next = { ...progressRef.current, currentArticleId: hit.articleId };
    progressRef.current = next;
    saveProgress(next);
    setProgress(next);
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
    const next = { ...progressRef.current, currentArticleId: item.articleId };
    progressRef.current = next;
    saveProgress(next);
    setProgress(next);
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

  const handleSelectSegment = useCallback((paragraph: Paragraph, segment: TextSegment) => {
    setSelectedTerm({ paragraph, segment });
  }, []);

  const handleExitSelect = useCallback(() => {
    setTapSelect(false);
  }, []);

  const handleJumpConsumed = useCallback(() => {
    setJumpTarget(null);
  }, []);

  const handleSwitchSubject = useCallback((next: SubjectMode) => {
    setSubject(next);
    saveActiveSubject(next);
    setTapSelect(false);
    if (!hasSeenOnboarding(next)) {
      setOnboardingSubject(next);
    }
  }, []);

  // 启动完成（开屏与首次引导结束后）自动静默检测新版本（6小时冷却，已跳过版本不再提示）
  useEffect(() => {
    if (showSplash || showOnboarding || autoCheckedRef.current) return;
    autoCheckedRef.current = true;
    if (!isAutoCheckDue()) return;
    let cancelled = false;
    void checkGithubUpdate().then((res) => {
      if (cancelled) return;
      if (res.status !== 'error') {
        markAutoCheckDone();
      }
      if (res.status !== 'update_available') return;
      const skipped = getSkippedVersion();
      if (shouldPromptUpdate(res.release.version, APP_VERSION, skipped, 'auto')) {
        setUpdateModalWasSkipped(false);
        setUpdateModalRelease(res.release);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [showSplash, showOnboarding]);

  const handleManualCheckUpdate = useCallback(async () => {
    if (checkingUpdate) return;
    setCheckingUpdate(true);
    setUpdateStatusText('正在连接 GitHub 检查最新版本…');
    const res = await checkGithubUpdate();
    setCheckingUpdate(false);

    if (res.status === 'update_available') {
      const skipped = getSkippedVersion();
      const wasSkipped = Boolean(skipped && compareVersions(res.release.version, skipped) <= 0);
      setUpdateStatusText(`发现新版本 ${res.release.version}`);
      setUpdateModalWasSkipped(wasSkipped);
      setUpdateModalRelease(res.release);
      return;
    }

    if (res.status === 'up_to_date') {
      setUpdateStatusText(`当前已是最新版本（${res.currentVersion}）`);
      showToast('当前已是最新版本');
      return;
    }

    setUpdateStatusText(res.message);
  }, [checkingUpdate, showToast]);

  const handleSkipUpdateVersion = useCallback(
    (version: string) => {
      persistSkippedVersion(version);
      setSkippedVersion(version);
      setUpdateModalRelease(null);
      showToast(`已跳过 ${version}，该版本不再提示`);
    },
    [showToast]
  );

  const handleClearSkippedVersion = useCallback(() => {
    clearSkippedVersion();
    setSkippedVersion(null);
    showToast('已恢复新版本提醒');
  }, [showToast]);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
    try {
      sessionStorage.setItem('yiguwen_splash_seen', '1');
    } catch {
      // ignore
    }
    if (!hasSeenOnboarding(subject)) {
      setOnboardingSubject(subject);
    }
  }, [subject]);

  const handleFinishOnboarding = useCallback(() => {
    if (onboardingSubject) {
      markOnboardingSeen(onboardingSubject);
    }
    setOnboardingSubject(null);
  }, [onboardingSubject]);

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
      if (updateModalRelease) {
        setUpdateModalRelease(null);
        return;
      }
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
      const back = document.querySelector<HTMLElement>('[data-zback]');
      if(back){back.click();return;}
      if (subject === 'zhongji') {
        if (zhongjiChapterId) {
          setZhongjiChapterId(null);
          return;
        }
        if (zhongjiTab !== 'roadmap') {
          setZhongjiTab('roadmap');
          return;
        }
      } else {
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
    updateModalRelease,
    showOnboarding,
    handleFinishOnboarding,
    translationResult,
    selectedTerm,
    settingsOpen,
    subject,
    zhongjiChapterId,
    zhongjiTab,
    tapSelect,
    activeTab,
    selectedExamPaperId,
    showToast,
  ]);

  return (
    <div className="relative h-full w-full flex flex-col overflow-hidden">
      {subject === 'zhongji' ? (
        <ZhongjiApp
          activeTab={zhongjiTab}
          activeChapterId={zhongjiChapterId}
          onChangeTab={(tab) => {
            setZhongjiTab(tab);
            if (tab !== 'roadmap') setZhongjiChapterId(null);
          }}
          onSelectChapter={setZhongjiChapterId}
          onSwitchSubject={handleSwitchSubject}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      ) : (
        <>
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
                onExitSelect={handleExitSelect}
                article={currentArticle}
                articles={ARTICLES}
                settings={settings}
                savedKeys={savedKeys}
                jumpTarget={jumpTarget}
                initialScrollTop={progress.scrollPositions[currentArticle.id] ?? 0}
                onSelectSegment={handleSelectSegment}
                onRequestTranslate={handleRequestTranslate}
                onSelectArticle={handleSelectArticle}
                onScrollSave={handleScrollSave}
                onJumpConsumed={handleJumpConsumed}
              />
            )}

            {activeTab === 'toc' && (
              <TocView
                articles={ARTICLES}
                currentArticleId={currentArticle.id}
                scriptMode={settings.scriptMode}
                onSelectArticle={handleSelectArticle}
                onSwitchSubject={handleSwitchSubject}
                onOpenSettings={() => setSettingsOpen(true)}
              />
            )}

            {activeTab === 'exams' && (
              <ExamView
                selectedPaperId={selectedExamPaperId}
                onSelectPaper={setSelectedExamPaperId}
                onSwitchSubject={handleSwitchSubject}
                onOpenSettings={() => setSettingsOpen(true)}
              />
            )}

            {activeTab === 'search' && (
              <SearchView
                articles={ARTICLES}
                scriptMode={settings.scriptMode}
                onJumpToHit={handleJumpToHit}
                onSwitchSubject={handleSwitchSubject}
                onOpenSettings={() => setSettingsOpen(true)}
              />
            )}

            {activeTab === 'vocab' && (
              <VocabView
                items={vocab}
                articles={ARTICLES}
                scriptMode={settings.scriptMode}
                onJumpToVocab={handleJumpToVocab}
                onRemoveVocab={handleRemoveVocab}
                onSwitchSubject={handleSwitchSubject}
                onOpenSettings={() => setSettingsOpen(true)}
              />
            )}
          </main>

          <BottomNav
            activeTab={activeTab}
            vocabCount={vocab.length}
            onChangeTab={(tab) => setActiveTab(tab)}
          />
        </>
      )}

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
        checkingUpdate={checkingUpdate}
        updateStatusText={updateStatusText}
        skippedVersion={skippedVersion}
        onCheckUpdate={() => void handleManualCheckUpdate()}
        onClearSkippedVersion={handleClearSkippedVersion}
        onUpdate={updateSettings}
        onReplayOnboarding={() => setOnboardingSubject(subject)}
        onClose={() => setSettingsOpen(false)}
      />

      <UpdateModal
        release={updateModalRelease}
        wasPreviouslySkipped={updateModalWasSkipped}
        onSkipVersion={handleSkipUpdateVersion}
        onDismiss={() => setUpdateModalRelease(null)}
      />

      <OnboardingGuide
        open={showOnboarding}
        subject={onboardingSubject ?? subject}
        onFinish={handleFinishOnboarding}
      />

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
