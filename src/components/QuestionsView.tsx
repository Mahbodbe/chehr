import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, MessageSquarePlus, MessagesSquare, RefreshCw } from 'lucide-react';
import { toFaDigits } from '../utils/formatText';

interface GitHubIssue {
  id: number;
  number: number;
  title: string;
  body: string | null;
  state: 'open' | 'closed';
  comments: number;
  html_url: string;
  created_at: string;
  pull_request?: unknown;
  user: {
    login: string;
    avatar_url: string;
  };
}

const REPO = 'Mahbodbe/chehr';

export function QuestionsView() {
  const [issues, setIssues] = useState<GitHubIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qTitle, setQTitle] = useState('');
  const [qBody, setQBody] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  const fetchQuestions = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `https://api.github.com/repos/${REPO}/issues?labels=question&state=all&per_page=30`,
        { signal: controller.signal }
      );
      if (res.status === 403 || res.status === 429) {
        setError(
          'سقف درخواست‌های موقت API گیتهاب پر شده است (Rate Limit). چند دقیقه دیگر دوباره تلاش کنید یا مستقیم پرسش‌ها را در مخزن گیتهاب ببینید.'
        );
        return;
      }
      if (!res.ok) throw new Error('خطا در دریافت پرسش‌ها از گیتهاب');
      const data: GitHubIssue[] = await res.json();
      // Exclude GitHub Pull Requests (which /issues endpoint also returns)
      setIssues(data.filter((item) => !item.pull_request));
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError('فعلاً اتصال به گیتهاب برقرار نشد؛ می‌توانید مستقیم از دکمه‌ی زیر پرسش خود را ثبت کنید.');
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchQuestions();
    return () => abortRef.current?.abort();
  }, [fetchQuestions]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      labels: 'question',
      title: qTitle.trim() || 'پرسش درباره‌ی اساطیر ایران',
      body: qBody.trim() || 'پرسش خود را اینجا بنویسید...',
    });
    window.open(
      `https://github.com/${REPO}/issues/new?${params.toString()}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <section className="questions-panel" aria-label="بخش پرسش‌ها و گفتگوها">
      <div
        className="tree-header"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}
      >
        <div>
          <strong style={{ fontSize: '1.05rem', display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <MessagesSquare size={18} color="var(--accent-bronze)" />
            پرسش‌های خوانندگان (متصل به GitHub Issues)
          </strong>
          <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            برای ثبت پرسش یا پیشنهاد جُستار جدید به حساب رایگان گیتهاب نیاز دارید؛ پاسخ‌ها همین‌جا نمایش داده می‌شوند.
          </div>
        </div>
        <button type="button" className="btn" onClick={() => void fetchQuestions()} disabled={loading}>
          <RefreshCw size={14} />
          بروزرسانی فهرست
        </button>
      </div>

      <form className="question-form" onSubmit={handleSubmit}>
        <h3 style={{ margin: '0 0 10px', fontSize: '0.95rem', color: 'var(--accent-bronze)' }}>
          طرح پرسش جدید یا پیشنهاد جُستار
        </h3>
        <label className="form-field-label" htmlFor="question-title-input">
          عنوان پرسش
        </label>
        <input
          id="question-title-input"
          type="text"
          className="search-input"
          style={{ paddingInlineStart: 14, borderRadius: 'var(--radius-sm)' }}
          placeholder="مثلاً: تفاوت فرّه کیانی با فروهر چیست؟"
          value={qTitle}
          onChange={(e) => setQTitle(e.target.value)}
          required
        />
        <label className="form-field-label" htmlFor="question-body-input">
          توضیح یا منبع پیشنهادی (اختیاری)
        </label>
        <textarea
          id="question-body-input"
          className="question-textarea"
          rows={3}
          placeholder="توضیح بیشتر یا منبعی که در ذهن دارید..."
          value={qBody}
          onChange={(e) => setQBody(e.target.value)}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
            ثبت نهایی در گیتهاب انجام می‌شود (نیازمند ورود به حساب گیتهاب).
          </span>
          <button type="submit" className="btn btn-primary">
            <MessageSquarePlus size={15} />
            ثبت پرسش در گیتهاب
          </button>
        </div>
      </form>

      <div style={{ marginTop: 22 }}>
        {loading ? (
          <div className="empty-state">در حال دریافت پرسش‌ها...</div>
        ) : error ? (
          <div className="empty-state">{error}</div>
        ) : issues.length === 0 ? (
          <div className="empty-state">
            هنوز پرسشی ثبت نشده است—نخستین پرسش را از فرم بالا بپرسید!
          </div>
        ) : (
          <div className="questions-list">
            {issues.map((issue) => (
              <a
                key={issue.id}
                href={issue.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="question-card"
              >
                <div className="question-card-top">
                  <strong>{issue.title}</strong>
                  <span className="entity-kind-badge">
                    {issue.state === 'closed'
                      ? 'پاسخ‌داده‌شده ✓'
                      : `${toFaDigits(issue.comments)} دیدگاه`}
                  </span>
                </div>
                {issue.body && (
                  <p className="question-card-body">
                    {issue.body.length > 220 ? `${issue.body.slice(0, 220)}…` : issue.body}
                  </p>
                )}
                <div className="question-card-meta">
                  <span>پرسشگر: {issue.user.login}</span>
                  <span>•</span>
                  <span>شماره #{toFaDigits(issue.number)}</span>
                  <span
                    style={{
                      marginInlineStart: 'auto',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      color: 'var(--accent-bronze)',
                    }}
                  >
                    مشاهده و پاسخ
                    <ExternalLink size={12} />
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
