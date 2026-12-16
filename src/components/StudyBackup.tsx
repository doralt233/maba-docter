import { useState } from 'react';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { byId, max } from '../utils/study';
import { getTodayDateKey } from '../utils/zhongjiStorage';
import { bankById } from '../utils/exam';
const android = registerPlugin<{ write(options: { name: string; data: string }): Promise<void> }>(
  'StudyFiles',
);
const classic = [
  'reader_vocab',
  'reader_progress',
  'exam_answers',
  'wrong_book',
  'random',
  'self_scores',
  'zj_classic_levels',
  'zj_classic_due',
];
const zj = [
  'chapters_done',
  'flashcards',
  'exam_date',
  'quiz_answers',
  'fill_answers',
  'wrong_book',
  'daily_stats',
  'mock_records',
  'seen',
  'latest',
  'due',
  'draft',
  'random',
  'history',
  'search',
].map((k) => 'zj_' + k);
const keys = (scope: string) =>
  (scope === '医古文' ? classic : scope === '中基' ? zj : [...classic, ...zj]).map(
    (k) => 'yiguwen_' + k + '_v1',
  );
const arrayKeys = [
  'reader_vocab',
  'wrong_book',
  'zj_wrong_book',
  'zj_chapters_done',
  'zj_history',
  'zj_search',
];
const stringMap = (x: unknown) =>
  object(x) && Object.values(x as object).every((v) => typeof v === 'string');
const object = (x: unknown) => x !== null && typeof x === 'object' && !Array.isArray(x);
function valid(key: string, str: string) {
  const name = key.slice(8, -3);
  if (name === 'zj_exam_date') return str === '' || /^\d{4}-\d\d-\d\d$/.test(str);
  const x = JSON.parse(str);
  if (name === 'self_scores' || name === 'exam_answers')
    return object(x) && Object.values(x).every(stringMap);
  if (name === 'random')
    return (
      Array.isArray(x.ids) &&
      x.ids.every((id: string) => bankById.has(id)) &&
      stringMap(x.answers) &&
      typeof x.submitted === 'boolean'
    );
  if (name === 'zj_draft' || name === 'zj_random')
    return (
      x === null ||
      (object(x) &&
        Array.isArray(x.ids) &&
        x.ids.length > 0 &&
        x.ids.length === new Set(x.ids).size &&
        x.ids.every((id: string) => {
          const q = byId.get(id);
          if (!q) return false;
          if (
            'options' in q &&
            x.order?.[id]?.split('').sort().join('') !==
              q.options
                .map((o) => o.key)
                .sort()
                .join('')
          )
            return false;
          const n = x.scores?.[id];
          return n === undefined || (Number.isInteger(n) && n >= 0 && n <= max(q));
        }) &&
        typeof x.title === 'string' &&
        typeof x.id === 'string' &&
        typeof x.submitted === 'boolean' &&
        stringMap(x.values) &&
        stringMap(x.order) &&
        object(x.scores) &&
        Array.isArray(x.flags) &&
        Array.isArray(x.checked) &&
        Number.isFinite(x.end))
    );
  if (name === 'reader_vocab')
    return (
      Array.isArray(x) &&
      x.every((v) => typeof v?.sc === 'string' && typeof v.annotation?.meaning === 'string')
    );
  if (name === 'zj_daily_stats')
    return (
      object(x.days) &&
      Object.values(x.days).every((v: any) =>
        ['quizzes', 'cards', 'mocks', 'blanks'].every((k) => Number.isFinite(v?.[k])),
      )
    );
  if (name === 'zj_mock_records')
    return (
      object(x) &&
      Object.values(x).every((v: any) => Number.isFinite(v?.bestScore) && Number.isFinite(v?.attempts))
    );
  if (name === 'zj_history')
    return Array.isArray(x) && x.every((v) => Array.isArray(v?.wrong) && typeof v.title === 'string');
  if (name.includes('wrong_book'))
    return Array.isArray(x) && x.every((v) => typeof v?.questionId === 'string');
  if (name === 'zj_quiz_answers' || name === 'zj_fill_answers')
    return object(x) && Object.values(x).every((v) => typeof v === 'string');
  return arrayKeys.includes(name) ? Array.isArray(x) && x.every((v) => typeof v === 'string') : object(x);
}
export function Backup() {
  const [scope, select] = useState('两科');
  const [message, tell] = useState('');
  const last = Number(localStorage.getItem('yiguwen_backup_' + scope) || 0);
  async function download() {
    const data = JSON.stringify({
      format: 'yiguwen-1',
      scope,
      values: Object.fromEntries(keys(scope).map((k) => [k, localStorage.getItem(k)])),
    });
    const name = '中医大学习-' + scope + '-' + getTodayDateKey() + '.json';
    try {
      if (Capacitor.getPlatform() === 'android') await android.write({ name, data });
      else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      }
      localStorage.setItem('yiguwen_backup_' + scope, String(Date.now()));
      tell('已发起导出，请在保存位置确认文件。');
    } catch {
      tell('没有完成导出，请重新选择保存位置。');
    }
  }
  async function restore(file: File) {
    try {
      if (file.size > 10 * 1024 * 1024) throw Error();
      const { format, scope: from, values } = JSON.parse(await file.text());
      if (format !== 'yiguwen-1' || !['两科', '中基', '医古文'].includes(from) || !object(values))
        throw Error();
      const list = keys(from);
      if (!list.every((k) => values[k] === null || (typeof values[k] === 'string' && valid(k, values[k]))))
        throw Error();
      if (!confirm('将用文件覆盖「' + from + '」学习数据，包括当前作答。请先备份，确认恢复并重新加载？'))
        return;
      const prev = list.map((k) => localStorage.getItem(k));
      try {
        list.forEach((k) =>
          values[k] === null ? localStorage.removeItem(k) : localStorage.setItem(k, values[k]),
        );
      } catch {
        list.forEach((k) => localStorage.removeItem(k));
        prev.forEach((v, i) => {
          if (v !== null) localStorage.setItem(list[i], v);
        });
        throw Error();
      }
      location.reload();
    } catch {
      tell('无法恢复，请检查备份版本、文件完整性和剩余空间。');
    }
  }
  return (
    <details className="panel">
      <summary>学习备份与恢复 {Date.now() - last > 7 * 86400000 ? '· 建议备份' : ''}</summary>
      <small>保存在本机，不上传。只导入自己的文件，导入范围由文件决定。</small>
      <select aria-label="导出范围" value={scope} onChange={(e) => select(e.target.value)}>
        {['两科', '医古文', '中基'].map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      <button onClick={download}>导出备份</button>
      <label>
        选择文件恢复
        <input
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) restore(file);
            e.target.value = '';
          }}
        />
      </label>
      <small role="status">{message}</small>
    </details>
  );
}
