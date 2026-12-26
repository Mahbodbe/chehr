import { useMemo, useState } from 'react';
import { Award, CheckCircle2, Download, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import type { AtlasEntity } from '../types/atlas';

interface QuizViewProps {
  allEntities: AtlasEntity[];
  onSelectEntity: (id: string) => void;
}

import { QUESTION_BANK, type QuizScope } from '../data/quizQuestions';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const SCOPE_LABELS: Record<QuizScope, string> = {
  all: 'همه',
  iran: 'ایران',
  egypt: 'مصر',
  greece: 'یونان و روم',
  norse: 'نورس',
};

const QUESTION_COUNTS = [5, 10, 15] as const;

export function QuizView({ allEntities, onSelectEntity }: QuizViewProps) {
  const [scope, setScope] = useState<QuizScope>('all');
  const [count, setCount] = useState<number>(5);
  const [seed, setSeed] = useState(0);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const questions = useMemo(() => {
    void seed;
    const pool = scope === 'all' ? QUESTION_BANK : QUESTION_BANK.filter((q) => q.scope === scope);
    return shuffle(pool).slice(0, Math.min(count, pool.length));
  }, [scope, count, seed]);

  const current = questions[idx];

  const reset = (nextScope: QuizScope = scope, nextCount: number = count) => {
    setScope(nextScope);
    setCount(nextCount);
    setSeed((s) => s + 1);
    setIdx(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  const choose = (optIndex: number) => {
    if (selected !== null) return;
    setSelected(optIndex);
    if (optIndex === current.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const next = () => {
    if (idx + 1 >= questions.length) {
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
      setSelected(null);
    }
  };

  const rank =
    score === questions.length
      ? 'اسطوره‌شناسِ چِهر'
      : score >= 4
      ? 'راویِ دانای اساطیر'
      : score >= 2
      ? 'جوینده‌ی کهن‌الگوها'
      : 'رهجوی نوآموزِ اطلس';

  const downloadScoreCard = () => {
    const W = 1200;
    const H = 630;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#151311';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(209, 164, 92, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, W - 56, H - 56);
    ctx.fillStyle = '#C89B54';
    ctx.fillRect(28, 28, W - 56, 7);

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#D1A45C';
    ctx.font = '600 26px "Vazirmatn", "IBM Plex Sans Arabic", Tahoma, sans-serif';
    ctx.fillText(`آزمون اسطوره‌شناسی چِهر  •  ${SCOPE_LABELS[scope]}`, W / 2, 130);

    ctx.fillStyle = '#F4EFE6';
    ctx.font = '700 84px "Vazirmatn", "IBM Plex Sans Arabic", Tahoma, sans-serif';
    ctx.fillText(
      `${score.toLocaleString('fa-IR')} از ${questions.length.toLocaleString('fa-IR')}`,
      W / 2,
      275
    );

    ctx.fillStyle = '#E0C48F';
    ctx.font = '700 42px "Vazirmatn", "IBM Plex Sans Arabic", Tahoma, sans-serif';
    ctx.fillText(rank, W / 2, 365);

    ctx.fillStyle = '#B8AE9E';
    ctx.font = '400 24px "Vazirmatn", "IBM Plex Sans Arabic", Tahoma, sans-serif';
    ctx.fillText('چهار سنت ایران، مصر، یونان و نورس در یک اطلس مستند', W / 2, 445);

    ctx.fillStyle = '#8F877B';
    ctx.direction = 'ltr';
    ctx.font = '500 22px ui-monospace, monospace';
    ctx.fillText('mahbodbe.github.io/chehr', W / 2, 555);

    const a = document.createElement('a');
    a.download = `chehr-quiz-${score}-of-${questions.length}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  const linkedEntity = current ? allEntities.find((e) => e.id === current.entityId) : undefined;

  return (
    <section className="tree-panel" aria-label="آزمون کوتاه اسطوره‌شناسی">
      <div className="tree-header section-header-row">
        <div>
          <strong className="section-title-inline">
            <Sparkles size={17} color="var(--accent-bronze)" />
            آزمون تعاملی اسطوره‌شناسی (چند چهره می‌شناسی؟)
          </strong>
          <div className="section-sub-muted">
            ۵ پرسش کوتاه با پاسخ تشریحی، لینک مستقیم به جُستارها و کارت امتیاز قابل اشتراک‌گذاری
          </div>
        </div>
        <div className="chip-row">
          {(Object.keys(SCOPE_LABELS) as QuizScope[]).map((sc) => (
            <button
              key={sc}
              type="button"
              className="chip"
              aria-pressed={scope === sc}
              onClick={() => reset(sc, count)}
            >
              {SCOPE_LABELS[sc]}
            </button>
          ))}
          <span className="chip-group-label" style={{ marginInlineStart: 8 }}>تعداد:</span>
          {QUESTION_COUNTS.map((n) => (
            <button
              key={n}
              type="button"
              className="chip"
              aria-pressed={count === n}
              onClick={() => reset(scope, n)}
            >
              {n.toLocaleString('fa-IR')} پرسش
            </button>
          ))}
        </div>
      </div>

      {finished ? (
        <div className="quiz-finish-box" role="status" aria-live="polite">
          <Award size={44} color="var(--accent-bronze)" className="quiz-award-icon" />
          <h3 className="quiz-score-heading">
            امتیاز شما: {score.toLocaleString('fa-IR')} از {questions.length.toLocaleString('fa-IR')}
          </h3>
          <p className="quiz-rank-label">لقب شما: {rank}</p>
          <div className="quiz-finish-actions">
            <button type="button" className="btn" onClick={downloadScoreCard}>
              <Download size={16} />
              ذخیره‌ی کارت امتیاز (PNG برای توییتر)
            </button>
            <button type="button" className="btn" onClick={() => reset(scope)}>
              <RotateCcw size={16} />
              دور جدید با پرسش‌های تازه
            </button>
          </div>
        </div>
      ) : (
        current && (
          <div className="quiz-stage">
            <div className="quiz-progress-bar" aria-live="polite">
              <span>
                پرسش {(idx + 1).toLocaleString('fa-IR')} از {questions.length.toLocaleString('fa-IR')}
              </span>
              <span>امتیاز فعلی: {score.toLocaleString('fa-IR')}</span>
            </div>

            <h3 className="quiz-prompt">{current.prompt}</h3>

            <div className="quiz-options-grid">
              {current.options.map((opt, i) => {
                const isPicked = selected === i;
                const isCorrect = i === current.correctIndex;
                const optClass = [
                  'quiz-option-btn',
                  selected !== null && isCorrect ? 'is-correct' : '',
                  selected !== null && isPicked && !isCorrect ? 'is-wrong' : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={selected !== null}
                    onClick={() => choose(i)}
                    className={optClass}
                  >
                    <span>{opt}</span>
                    {selected !== null && isCorrect && <CheckCircle2 size={18} color="#4e7264" />}
                    {selected !== null && isPicked && !isCorrect && <XCircle size={18} color="var(--accent-ochre)" />}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div className="compare-meta-block quiz-feedback-box" role="status" aria-live="polite">
                <p className="quiz-feedback-text">{current.explanation}</p>
                <div className="quiz-feedback-actions">
                  {linkedEntity && (
                    <button
                      type="button"
                      className="chip"
                      onClick={() => onSelectEntity(linkedEntity.id)}
                    >
                      باز کردن جُستار «{linkedEntity.title}» ←
                    </button>
                  )}
                  <button type="button" className="btn btn-primary" autoFocus onClick={next}>
                    {idx + 1 >= questions.length ? 'مشاهده‌ی نتیجه‌ی نهایی' : 'پرسش بعدی ←'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      )}
    </section>
  );
}
