import {Classics} from './Memory';
import { useRef, useState } from 'react';
import { BookMarked, BookOpen, ChevronRight, Sparkles } from 'lucide-react';
import type { Article, ScriptMode } from '../types/article';
import type { SubjectMode } from '../types/zhongji';
import { countArticleAnnotations, countArticleChars } from '../utils/segmentBuilder';
import { useAndroidSafeScroll } from '../hooks/useAndroidSafeScroll';
import { SubjectSwitcher } from './SubjectSwitcher';
import { YiguwenKnowledgeModal } from './YiguwenKnowledgeModal';
import { YIGUWEN_KNOWLEDGE_ITEMS } from '../data/yiguwenKnowledge';

interface TocViewProps {
  articles: Article[];
  currentArticleId: string;
  scriptMode: ScriptMode;
  onSelectArticle: (articleId: string) => void;
  onSwitchSubject: (next: SubjectMode) => void;
  onOpenSettings: () => void;
}

const NUMERALS = ['壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌'];

export function TocView({
  articles,
  currentArticleId,
  scriptMode,
  onSelectArticle,
  onSwitchSubject,
  onOpenSettings,
}: TocViewProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [knowledgeOpen, setKnowledgeOpen] = useState(false);
  useAndroidSafeScroll(scrollRef, [articles.length], false);

  return (
    <div
      ref={scrollRef}
      className="flex-1 min-h-0 h-full overflow-y-auto px-4 pt-[calc(env(safe-area-inset-top,0px)+1rem)] pb-[calc(env(safe-area-inset-bottom,0px)+5.5rem)]"
      style={{ WebkitOverflowScrolling: 'touch', overscrollBehaviorY: 'contain' }}
    >
      <div className="max-w-2xl mx-auto">
        <SubjectSwitcher
          subject="yiguwen"
          onChange={onSwitchSubject}
          onOpenSettings={onOpenSettings}
        />

        <Classics initial={currentArticleId}/>

        <button
          type="button"
          onClick={() => setKnowledgeOpen(true)}
          className="w-full text-left rounded-2xl p-3.5 mb-4 flex items-center justify-between gap-3 transition-opacity active:opacity-85"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1.5px solid var(--accent-celadon)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--accent-celadon-soft)',
                color: 'var(--accent-celadon)',
              }}
            >
              <BookMarked className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="font-serif font-bold text-[15px] tracking-wide">
                医古文期末知识点总表
              </div>
              <p className="text-[11px] font-sans truncate" style={{ color: 'var(--text-secondary)' }}>
                通假 / 古今异义 / 活用 / 虚词 / 句式 / 难读字 / 常识 · 共 {YIGUWEN_KNOWLEDGE_ITEMS.length} 条
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-celadon)' }} />
        </button>

        <YiguwenKnowledgeModal open={knowledgeOpen} onClose={() => setKnowledgeOpen(false)} />
        <header className="mb-5">
          <div className="flex items-center gap-2">
            <img
              src="./app-icon.png"
              alt="医古文精读"
              className="w-9 h-9 rounded-lg shrink-0 object-cover shadow-sm"
              style={{ border: '1px solid var(--border-subtle)' }}
            />
            <div>
              <h1 className="text-xl font-bold tracking-wider">医古文精读</h1>
              <p className="text-xs font-sans" style={{ color: 'var(--text-secondary)' }}>
                离线经典八篇 · 简繁切换 · 全文注音 · 点词查注
              </p>
            </div>
          </div>
        </header>

        <div className="space-y-3">
          {articles.map((article, idx) => {
            const isCurrent = article.id === currentArticleId;
            const chars = countArticleChars(article.paragraphs);
            const annos = countArticleAnnotations(article.paragraphs);
            const title = scriptMode === 'tc' ? article.titleTc : article.titleSc;

            return (
              <button
                key={article.id}
                type="button"
                onClick={() => onSelectArticle(article.id)}
                className="w-full text-left rounded-2xl p-4 transition-opacity active:opacity-85"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: isCurrent
                    ? '1.5px solid var(--accent-cinnabar)'
                    : '1px solid var(--border-subtle)',
                }}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-base font-bold shrink-0 mt-0.5"
                    style={{
                      backgroundColor: isCurrent
                        ? 'var(--accent-cinnabar)'
                        : 'var(--bg-surface)',
                      color: isCurrent ? '#FAF7F0' : 'var(--accent-cinnabar)',
                    }}
                  >
                    {NUMERALS[idx] ?? idx + 1}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-[17px] font-bold tracking-wide truncate">
                        《{title}》
                      </h2>
                      {isCurrent && (
                        <span
                          className="shrink-0 px-2 py-0.5 rounded-full text-[11px] font-sans font-medium"
                          style={{
                            backgroundColor: 'var(--accent-cinnabar-soft)',
                            color: 'var(--accent-cinnabar)',
                          }}
                        >
                          在读
                        </span>
                      )}
                    </div>

                    <p
                      className="text-xs font-sans mt-1 truncate"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {article.author} · {article.source}
                    </p>

                    <p
                      className="text-xs font-sans mt-2 line-clamp-2 leading-relaxed"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {article.intro}
                    </p>

                    <div
                      className="mt-2.5 flex items-center gap-4 text-[11px] font-sans"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" style={{ color: 'var(--accent-celadon)' }} />
                        约 {chars} 字
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--accent-cinnabar)' }} />
                        {annos} 处重点词注
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
