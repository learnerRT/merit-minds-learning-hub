import { useMemo, useState } from 'react';
import { ArrowRight, Check, UserCheck } from 'lucide-react';
import { useBranding } from '../../context/BrandContext';
import { scrollToId } from '../../lib/api';

type Track = 'SSC' | 'CBSE' | 'NEET';
type Mode = 'home' | 'online';
type GradeBand = '1-4' | '5-7' | '8' | '9' | '10' | '11-12';

const GRADE_OPTIONS: { key: GradeBand; label: string }[] = [
  { key: '1-4', label: 'Grades 1–4' },
  { key: '5-7', label: 'Grades 5–7' },
  { key: '8', label: 'Grade 8' },
  { key: '9', label: 'Grade 9' },
  { key: '10', label: 'Grade 10' },
  { key: '11-12', label: 'Grades 11–12' },
];

export function PlanFinder() {
  const { setEnquiryDraft } = useBranding();
  const [track, setTrack] = useState<Track>('CBSE');
  const [grade, setGrade] = useState<GradeBand>('10');
  const [mode, setMode] = useState<Mode>('home');

  const recommendation = useMemo(() => {
    if (track === 'NEET') {
      return {
        mentor: 'Aarti Landage',
        hours: '2.5 hours / session',
        price: '₹1,000 / session',
        subjects: 'NEET Biology Mentorship',
        highlights: [
          'Topic-wise MCQ quizzes & timed mock analysis',
          'High-yield flashcards & NCERT line-by-line recall',
          'PYQ breakdowns & personal weekly study plan',
        ],
        boardForForm: 'CBSE' as const,
        gradeForForm: 'NEET Aspirant',
      };
    }

    const isPrimary = grade === '1-4' || grade === '5-7' || grade === '8';
    const mentor = isPrimary ? 'Kavita Landage' : 'Aarti Landage';

    if (mode === 'online') {
      if (grade === '11-12') {
        return {
          mentor: 'Aarti Landage',
          hours: '2 hours / session (+ Sunday mentorship option)',
          price: '₹800 / session · or ₹999 / month mentorship',
          subjects: 'Std 11–12 Biology (or Sunday All-Subject Mentorship)',
          highlights: [
            `Full ${track} Higher Secondary Biology support`,
            'Sunday all-subject mentorship option available',
            'Diagram drills, NCERT notes & board test prep',
          ],
          boardForForm: track,
          gradeForForm: 'Grades 11–12',
        };
      }
      if (track === 'SSC' && isPrimary && grade !== '8') {
        return {
          mentor: 'Kavita Landage',
          hours: '1.5 hours / session (Home Visit recommended)',
          price: `₹${grade === '1-4' ? 250 : 350} / session`,
          subjects: 'Maths, English & Core Foundations',
          highlights: [
            '1-on-1 foundational attention at your home',
            'Full SSC homework, notebook & chapter test support',
            'Weekly progress updates shared with parents',
          ],
          boardForForm: track,
          gradeForForm: `Grades ${grade}`,
        };
      }
      const onlinePrice =
        track === 'SSC' ? 500 : grade === '8' || grade === '9' || grade === '10' ? 600 : 400;
      return {
        mentor,
        hours: '2 hours / live online session',
        price: `₹${onlinePrice} / session`,
        subjects:
          grade === '10' || grade === '9' || grade === '8'
            ? 'Science & Foundations'
            : 'Maths & Science',
        highlights: [
          `Full ${track} board syllabus support & live doubt clearing`,
          'Structured notes, revision worksheets & chapter tests',
          'Parent feedback after every milestone check',
        ],
        boardForForm: track,
        gradeForForm: grade.includes('-') ? `Grades ${grade}` : `Grade ${grade}`,
      };
    }

    const homeFeeMap: Record<GradeBand, number> = {
      '1-4': track === 'SSC' ? 250 : 300,
      '5-7': track === 'SSC' ? 350 : 400,
      '8': track === 'SSC' ? 450 : 500,
      '9': track === 'SSC' ? 600 : 800,
      '10': track === 'SSC' ? 600 : 800,
      '11-12': 800,
    };

    const subjectMap: Record<GradeBand, string> = {
      '1-4': 'Maths & Core Primary Subjects',
      '5-7': 'Maths & Science',
      '8': 'Std 8 Maths & Science',
      '9': 'Std 9 Science & Maths',
      '10': 'Std 10 Science only',
      '11-12': 'Std 11–12 Biology only (+ ₹999/mo Sunday mentorship)',
    };

    return {
      mentor,
      hours: '1.5 hours / home session',
      price: `₹${homeFeeMap[grade]} / session`,
      subjects: subjectMap[grade],
      highlights: [
        `Full ${track} academic support at your home`,
        'Step-by-step concept clarity & school homework guidance',
        'Regular chapter tests & parent feedback loop',
      ],
      boardForForm: track,
      gradeForForm: grade.includes('-') ? `Grades ${grade}` : `Grade ${grade}`,
    };
  }, [track, grade, mode]);

  const applyToEnquiry = () => {
    setEnquiryDraft({
      board: recommendation.boardForForm,
      grade: recommendation.gradeForForm,
      subjects: recommendation.subjects,
      message: `Interested in ${track === 'NEET' ? 'NEET Mentorship' : mode === 'home' ? 'Private Home Visits' : 'Live Online Classes'} (${recommendation.price}) with ${recommendation.mentor}.`,
      diagnostic: true,
    });
    scrollToId('contact');
  };

  return (
    <div
      className="mt-10 rounded-[28px] bg-white border border-[var(--line)] p-6 md:p-8 shadow-[0_24px_50px_-40px_rgba(14,30,69,0.35)]"
      data-testid="plan-finder"
    >
      <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-8 items-center">
        <div>
          <p className="eyebrow">2-Click Plan Finder</p>
          <h3 className="font-display font-bold text-2xl sm:text-3xl text-[var(--navy)] mt-2">
            Find your exact mentor &amp; fee
          </h3>

          <div className="mt-6 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
                1. Choose Board or Track
              </p>
              <div className="flex flex-wrap gap-2">
                {(['SSC', 'CBSE', 'NEET'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTrack(t)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      track === t
                        ? 'bg-[var(--navy)] text-[var(--gold)] border-[var(--navy)]'
                        : 'bg-[var(--cream)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--gold)]'
                    }`}
                  >
                    {t === 'NEET' ? 'NEET Mentorship' : `${t} Board`}
                  </button>
                ))}
              </div>
            </div>

            {track !== 'NEET' && (
              <>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
                    2. Select Grade
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {GRADE_OPTIONS.map((g) => (
                      <button
                        key={g.key}
                        type="button"
                        onClick={() => setGrade(g.key)}
                        className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                          grade === g.key
                            ? 'bg-[var(--gold)] text-[var(--navy)] border-[var(--gold)]'
                            : 'bg-[var(--cream)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--gold)]'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
                    3. Learning Format
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        ['home', 'Private Home Visit'],
                        ['online', 'Live Online Class'],
                      ] as const
                    ).map(([mKey, mLabel]) => (
                      <button
                        key={mKey}
                        type="button"
                        onClick={() => setMode(mKey)}
                        className={`rounded-full px-4 py-2 text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                          mode === mKey
                            ? 'bg-[var(--navy)] text-[var(--gold)] border-[var(--navy)]'
                            : 'bg-[var(--cream)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--gold)]'
                        }`}
                      >
                        {mLabel}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="rounded-3xl bg-[var(--navy)] text-[var(--cream)] p-6 md:p-7 border border-[var(--gold)]/50">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--gold-soft)]">
            <span className="inline-flex items-center gap-1.5">
              <UserCheck size={14} /> Mentor: {recommendation.mentor}
            </span>
            <span>{recommendation.hours}</span>
          </div>

          <p className="font-display font-bold text-2xl sm:text-3xl text-[var(--gold)] mt-3 tabular-nums">
            {recommendation.price}
          </p>
          <p className="text-sm text-slate-200 mt-1">{recommendation.subjects}</p>

          <ul className="mt-5 space-y-2 border-t border-white/15 pt-4">
            {recommendation.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2 text-xs sm:text-sm text-slate-200">
                <Check size={14} className="text-[var(--gold)] mt-0.5 shrink-0" />
                <span>{h}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={applyToEnquiry}
              data-testid="plan-finder-apply-btn"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--gold)] text-[var(--navy)] text-sm font-semibold px-5 py-2.5 hover:bg-[var(--gold-soft)] transition-colors cursor-pointer whitespace-nowrap"
            >
              Pre-fill enquiry with this plan <ArrowRight size={15} />
            </button>
            <button
              type="button"
              onClick={() => scrollToId('book')}
              className="rounded-full border border-white/25 text-[var(--cream)] text-sm font-semibold px-4 py-2.5 hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              Book a free call
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
