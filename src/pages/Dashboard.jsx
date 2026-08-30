import { useEffect, useMemo, useState } from 'react';
import { Sparkles, ShieldCheck } from 'lucide-react';
import { dashboardStats as initialStats, moodHistory as initialMoodHistory } from '../data/dummyData.js';
import { useAuth } from '../context/AuthContext.jsx';

function Dashboard() {
    const { user } = useAuth();

    const [moodHistory, setMoodHistory] = useState(() => {
        try {
            const raw = localStorage.getItem('moodHistory');
            return raw ? JSON.parse(raw) : initialMoodHistory;
        } catch {
            return initialMoodHistory;
        }
    });

    // `stats` are derived from `moodHistory` so compute them on render.

    const [showMoodModal, setShowMoodModal] = useState(false);
    const [newMoodScore, setNewMoodScore] = useState(8);
    const [newMoodNote, setNewMoodNote] = useState('');
    const [activeAssessment, setActiveAssessment] = useState(null);
    const [phq9Answers, setPhq9Answers] = useState(() => JSON.parse(localStorage.getItem('phq9')) || Array(9).fill(0));
    const [gad7Answers, setGad7Answers] = useState(() => JSON.parse(localStorage.getItem('gad7')) || Array(7).fill(0));
    const [sleepHours, setSleepHours] = useState(() => JSON.parse(localStorage.getItem('sleepHours')) || null);
    const [phq9UpdatedAt, setPhq9UpdatedAt] = useState(() => localStorage.getItem('phq9UpdatedAt') || null);
    const [gad7UpdatedAt, setGad7UpdatedAt] = useState(() => localStorage.getItem('gad7UpdatedAt') || null);
    const [sleepUpdatedAt, setSleepUpdatedAt] = useState(() => localStorage.getItem('sleepUpdatedAt') || null);

    const openAssessment = (which) => setActiveAssessment(which);
    const closeAssessment = () => setActiveAssessment(null);

    useEffect(() => {
        localStorage.setItem('moodHistory', JSON.stringify(moodHistory));
    }, [moodHistory]);

    // no persistent stats; they are derived from moodHistory

    const averageMood = useMemo(() => {
        if (!moodHistory || moodHistory.length === 0) return 0;
        const avg = Math.round((moodHistory.reduce((s, d) => s + (d.score || 0), 0) / moodHistory.length) * 10) / 10;
        return avg;
    }, [moodHistory]);

    const handleAddMood = (e) => {
        e?.preventDefault?.();
        const entry = {
            day: new Date().toLocaleDateString(undefined, { weekday: 'short' }),
            score: Number(newMoodScore),
            note: newMoodNote,
            createdAt: new Date().toISOString(),
        };

        const updated = [entry, ...moodHistory].slice(0, 14);
        setMoodHistory(updated);
        setNewMoodNote('');
        setNewMoodScore(8);
        setShowMoodModal(false);
    };

    // PHQ-9 scoring
    const phq9Score = phq9Answers.reduce((s, v) => s + Number(v || 0), 0);
    const phq9Severity = phq9Score >= 20 ? 'Severe' : phq9Score >= 15 ? 'Moderately severe' : phq9Score >= 10 ? 'Moderate' : phq9Score >= 5 ? 'Mild' : 'Minimal';

    // GAD-7 scoring
    const gad7Score = gad7Answers.reduce((s, v) => s + Number(v || 0), 0);
    const gad7Severity = gad7Score >= 15 ? 'Severe' : gad7Score >= 10 ? 'Moderate' : gad7Score >= 5 ? 'Mild' : 'Minimal';

    useEffect(() => { localStorage.setItem('phq9', JSON.stringify(phq9Answers)); }, [phq9Answers]);
    useEffect(() => { localStorage.setItem('gad7', JSON.stringify(gad7Answers)); }, [gad7Answers]);
    useEffect(() => { localStorage.setItem('sleepHours', JSON.stringify(sleepHours)); }, [sleepHours]);
    useEffect(() => { if (phq9UpdatedAt) localStorage.setItem('phq9UpdatedAt', phq9UpdatedAt); }, [phq9UpdatedAt]);
    useEffect(() => { if (gad7UpdatedAt) localStorage.setItem('gad7UpdatedAt', gad7UpdatedAt); }, [gad7UpdatedAt]);
    useEffect(() => { if (sleepUpdatedAt) localStorage.setItem('sleepUpdatedAt', sleepUpdatedAt); }, [sleepUpdatedAt]);

    // derive stats from moodHistory
    const stats = useMemo(() => {
        // average already computed above as averageMood
        const avg = averageMood;

        // compute consecutive self-care streak (score >=7)
        const sorted = [...moodHistory].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        let streak = 0;
        let lastDate = null;
        for (const entry of sorted) {
            if (entry.score >= 7) {
                const d = new Date(entry.createdAt);
                const dateOnly = new Date(d.getFullYear(), d.getMonth(), d.getDate());
                if (!lastDate) {
                    streak = 1;
                    lastDate = dateOnly;
                } else {
                    const diffDays = Math.round((lastDate - dateOnly) / (1000 * 60 * 60 * 24));
                    if (diffDays === 1) {
                        streak += 1;
                        lastDate = dateOnly;
                    } else if (diffDays === 0) {
                        // same day (multiple entries) — ignore
                        lastDate = dateOnly;
                        continue;
                    } else {
                        break;
                    }
                }
            } else {
                // stop streak when encounter a low score
                if (lastDate) break;
            }
        }

        // derive sleep quality from recent average (last 7 entries)
        const recent = moodHistory.slice(0, 7);
        const recentAvg = recent.length ? Math.round((recent.reduce((s, d) => s + (d.score || 0), 0) / recent.length) * 10) / 10 : avg;
        let sleepQuality = 'Unknown';
        if (recentAvg >= 7.5) sleepQuality = 'Good';
        else if (recentAvg >= 6) sleepQuality = 'Fair';
        else if (recentAvg > 0) sleepQuality = 'Poor';

        return [
            { id: 1, label: 'Mood Score', value: `${avg}/10`, detail: 'Live average' },
            { id: 2, label: 'Self-care streak', value: `${streak} days`, detail: 'Consecutive days with mood ≥ 7' },
            { id: 3, label: 'Sleep quality', value: sleepQuality, detail: `Derived from recent mood (${recentAvg}/10)` },
        ];
    }, [moodHistory, averageMood]);

    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="mb-10 rounded-[2rem] bg-gradient-to-r from-slate-950 via-slate-900 to-sky-800 px-8 py-10 text-white shadow-2xl shadow-slate-900/20">
                <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
                    <div>
                        <p className="text-sm uppercase tracking-[0.32em] text-sky-200">Welcome {user?.name || 'back'}</p>
                        <h1 className="mt-4 text-4xl font-semibold tracking-tight">Your mental wellness dashboard</h1>
                        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-200/90">A calm place to view your mood, complete quick self-care actions, and keep your progress in check.</p>
                    </div>
                    <div className="grid gap-4 rounded-[1.75rem] bg-slate-950/80 p-6">
                        <div className="rounded-3xl bg-slate-900/90 p-5">
                            <p className="text-xs uppercase tracking-[0.24em] text-sky-300">Mood check</p>
                            <p className="mt-3 text-3xl font-semibold">Feeling balanced today</p>
                            <p className="mt-2 text-sm text-slate-300">Your mood pattern looks stronger and more stable this week.</p>
                        </div>
                        <div className="rounded-3xl bg-slate-900/90 p-5">
                            <p className="text-xs uppercase tracking-[0.24em] text-sky-300">Self-care</p>
                            <p className="mt-3 text-3xl font-semibold">{(stats[1] && stats[1].value) || '0 days'}</p>
                            <p className="mt-2 text-sm text-slate-300">You’ve completed daily reflections and healthy check-ins consistently.</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Urgent resources banner (if suicidal ideation flagged) */}
            {phq9Answers[8] > 0 && (
                <div className="mb-6 rounded-lg border-l-4 border-red-600 bg-red-50 p-4 text-sm text-red-800">
                    <strong>Emergency guidance:</strong> Your answers indicate thoughts of self-harm. If you are in immediate danger, call your local emergency number or a crisis hotline right now. Seek help from a trusted person or medical professional.
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-3">
                {stats.map((item) => (
                    <article key={item.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-950">
                        <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">{item.label}</p>
                        <p className="mt-4 text-3xl font-semibold text-slate-900 dark:text-slate-white">{item.value}</p>
                        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.detail}</p>
                    </article>
                ))}
            </div>

            {/* Assessment summary card */}
            <div className="mt-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-950">
                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Latest assessments</h3>
                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                        <div className="rounded-xl bg-slate-50 p-4">
                            <p className="text-xs text-slate-500">PHQ‑9 (Depression)</p>
                            <p className="mt-2 text-lg font-semibold">{phq9Score} — {phq9Severity}</p>
                            <p className="mt-1 text-xs text-slate-500">{phq9UpdatedAt ? new Date(phq9UpdatedAt).toLocaleString() : 'Not completed'}</p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-4">
                            <p className="text-xs text-slate-500">GAD‑7 (Anxiety)</p>
                            <p className="mt-2 text-lg font-semibold">{gad7Score} — {gad7Severity}</p>
                            <p className="mt-1 text-xs text-slate-500">{gad7UpdatedAt ? new Date(gad7UpdatedAt).toLocaleString() : 'Not completed'}</p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-4">
                            <p className="text-xs text-slate-500">Sleep (hours)</p>
                            <p className="mt-2 text-lg font-semibold">{sleepHours !== null ? `${sleepHours} hrs` : 'Not recorded'}</p>
                            <p className="mt-1 text-xs text-slate-500">{sleepUpdatedAt ? new Date(sleepUpdatedAt).toLocaleString() : 'Not recorded'}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-[0.65fr_0.35fr]">
                <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-950">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Mood trend</p>
                            <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">Weekly mood overview</h2>
                        </div>
                        <Sparkles className="h-7 w-7 text-sky-600" />
                    </div>

                    <div className="rounded-[1.25rem] border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-slate-900/70">
                        <div className="space-y-2">
                            {moodHistory.map((day, idx) => (
                                <div key={day.createdAt || idx} className="flex items-center justify-between rounded-2xl bg-white/80 px-4 py-3 shadow-sm dark:bg-slate-950/70">
                                    <div>
                                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{day.day}</p>
                                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Weekly check-in</p>
                                        {day.note ? <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{day.note}</p> : null}
                                    </div>
                                    <span className="rounded-full bg-sky-100 px-3 py-1 text-sm font-semibold text-sky-700 dark:bg-sky-900/40 dark:text-sky-200">{day.score}/10</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <aside className="space-y-6 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-950">
                    <div>
                        <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Quick actions</p>
                        <div className="mt-4 space-y-3">
                            <button onClick={() => setShowMoodModal(true)} className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm text-slate-900 transition hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">Journal a mood note</button>
                            <button onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })} className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm text-slate-900 transition hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">Explore wellness tips</button>
                            <button onClick={() => openAssessment('phq9')} className="w-full rounded-3xl border border-slate-200 bg-white/80 px-4 py-3 text-left text-sm text-slate-900 transition hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">PHQ‑9 (Depression)</button>
                            <button onClick={() => openAssessment('gad7')} className="w-full rounded-3xl border border-slate-200 bg-white/80 px-4 py-3 text-left text-sm text-slate-900 transition hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">GAD‑7 (Anxiety)</button>
                            <button onClick={() => openAssessment('sleep')} className="w-full rounded-3xl border border-slate-200 bg-white/80 px-4 py-3 text-left text-sm text-slate-900 transition hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">Record sleep hours</button>
                        </div>
                    </div>
                    <div className="rounded-3xl bg-slate-50 p-5 dark:bg-slate-900">
                        <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Wellness tip</p>
                        <p className="mt-3 text-sm leading-7 text-slate-700 dark:text-slate-200">Try a short breathing break between tasks and notice how your body softens.</p>
                    </div>
                </aside>
            </div>

            <section className="mt-10 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-950">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Activity</p>
                        <h2 className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">Recent activities</h2>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                        <ShieldCheck className="h-5 w-5 text-sky-600" />
                        Updated just now
                    </div>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                    <div className="rounded-3xl bg-slate-50 p-5 dark:bg-slate-900">
                        <p className="text-sm text-slate-500 dark:text-slate-400">Mood entry</p>
                        <p className="mt-4 font-semibold text-slate-900 dark:text-white">Added reflection</p>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">You noted a calming moment after work.</p>
                    </div>
                    <div className="rounded-3xl bg-slate-50 p-5 dark:bg-slate-900">
                        <p className="text-sm text-slate-500 dark:text-slate-400">Resource</p>
                        <p className="mt-4 font-semibold text-slate-900 dark:text-white">Read stress relief guide</p>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Built healthy habits for worry and balance.</p>
                    </div>
                    <div className="rounded-3xl bg-slate-50 p-5 dark:bg-slate-900">
                        <p className="text-sm text-slate-500 dark:text-slate-400">Chat</p>
                        <p className="mt-4 font-semibold text-slate-900 dark:text-white">Talked to support</p>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">You asked for a calming breathing routine.</p>
                    </div>
                </div>
            </section>

            {showMoodModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <form onSubmit={handleAddMood} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg dark:bg-slate-950">
                        <h3 className="text-lg font-semibold">Journal a mood note</h3>
                        <p className="mt-2 text-sm text-slate-600">Add a quick mood score and optional note.</p>
                        <div className="mt-4">
                            <label className="block text-sm font-medium">Score (0-10)</label>
                            <input type="number" min="0" max="10" value={newMoodScore} onChange={(e) => setNewMoodScore(e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2" />
                        </div>
                        <div className="mt-4">
                            <label className="block text-sm font-medium">Note</label>
                            <textarea value={newMoodNote} onChange={(e) => setNewMoodNote(e.target.value)} rows={4} className="mt-1 w-full rounded-md border px-3 py-2" />
                        </div>
                        <div className="mt-4 flex items-center gap-3">
                            <button type="submit" className="rounded-full bg-emerald-600 px-4 py-2 text-white">Save</button>
                            <button type="button" onClick={() => setShowMoodModal(false)} className="rounded-full border px-4 py-2">Cancel</button>
                        </div>
                    </form>
                </div>
            )}
            {/* Assessment modal */}
            {activeAssessment === 'phq9' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <form onSubmit={(e) => { e.preventDefault(); setPhq9UpdatedAt(new Date().toISOString()); closeAssessment(); }} className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-lg dark:bg-slate-950 overflow-auto max-h-[80vh]">
                        <h3 className="text-lg font-semibold">PHQ‑9 — Depression questionnaire</h3>
                        <p className="mt-2 text-sm text-slate-600">Answer how often you've been bothered by the following over the last 2 weeks.</p>
                        <div className="mt-4 space-y-3">
                            {[
                                'Little interest or pleasure in doing things',
                                'Feeling down, depressed, or hopeless',
                                'Trouble falling or staying asleep, or sleeping too much',
                                'Feeling tired or having little energy',
                                'Poor appetite or overeating',
                                'Feeling bad about yourself',
                                'Trouble concentrating',
                                'Moving or speaking slowly or being fidgety',
                                'Thoughts that you would be better off dead or of hurting yourself',
                            ].map((q, i) => (
                                <div key={i} className="rounded-lg border p-3">
                                    <p className="text-sm font-medium">{i + 1}. {q}</p>
                                    <div className="mt-2 flex gap-2">
                                        {[0, 1, 2, 3].map((val) => (
                                            <button type="button" key={val} onClick={() => { const copy = [...phq9Answers]; copy[i] = val; setPhq9Answers(copy); }} className={`px-3 py-1 rounded ${phq9Answers[i] === val ? 'bg-emerald-600 text-white' : 'bg-slate-100'}`}>{['Not at all', 'Several days', 'More than half the days', 'Nearly every day'][val]}</button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                            <div>
                                <p className="text-sm">Score: <strong>{phq9Score}</strong></p>
                                <p className="text-xs text-slate-500">Severity: <strong>{phq9Severity}</strong></p>
                            </div>
                            <div className="flex gap-2">
                                <button type="button" onClick={() => { setPhq9Answers(Array(9).fill(0)); }} className="rounded-full border px-4 py-2">Reset</button>
                                <button type="submit" className="rounded-full bg-emerald-600 px-4 py-2 text-white">Save & Close</button>
                            </div>
                        </div>
                    </form>
                </div>
            )}

            {activeAssessment === 'gad7' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <form onSubmit={(e) => { e.preventDefault(); setGad7UpdatedAt(new Date().toISOString()); closeAssessment(); }} className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-lg dark:bg-slate-950 overflow-auto max-h-[80vh]">
                        <h3 className="text-lg font-semibold">GAD‑7 — Anxiety questionnaire</h3>
                        <p className="mt-2 text-sm text-slate-600">Answer how often you've been bothered by the following over the last 2 weeks.</p>
                        <div className="mt-4 space-y-3">
                            {[
                                'Feeling nervous, anxious, or on edge',
                                'Not being able to stop or control worrying',
                                'Worrying too much about different things',
                                'Trouble relaxing',
                                'Being so restless that it is hard to sit still',
                                'Becoming easily annoyed or irritable',
                                'Feeling afraid as if something awful might happen',
                            ].map((q, i) => (
                                <div key={i} className="rounded-lg border p-3">
                                    <p className="text-sm font-medium">{i + 1}. {q}</p>
                                    <div className="mt-2 flex gap-2">
                                        {[0, 1, 2, 3].map((val) => (
                                            <button type="button" key={val} onClick={() => { const copy = [...gad7Answers]; copy[i] = val; setGad7Answers(copy); }} className={`px-3 py-1 rounded ${gad7Answers[i] === val ? 'bg-emerald-600 text-white' : 'bg-slate-100'}`}>{['Not at all', 'Several days', 'More than half the days', 'Nearly every day'][val]}</button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                            <div>
                                <p className="text-sm">Score: <strong>{gad7Score}</strong></p>
                                <p className="text-xs text-slate-500">Severity: <strong>{gad7Severity}</strong></p>
                            </div>
                            <div className="flex gap-2">
                                <button type="button" onClick={() => { setGad7Answers(Array(7).fill(0)); }} className="rounded-full border px-4 py-2">Reset</button>
                                <button type="submit" className="rounded-full bg-emerald-600 px-4 py-2 text-white">Save & Close</button>
                            </div>
                        </div>
                    </form>
                </div>
            )}

            {activeAssessment === 'sleep' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                    <form onSubmit={(e) => { e.preventDefault(); setSleepUpdatedAt(new Date().toISOString()); closeAssessment(); }} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg dark:bg-slate-950">
                        <h3 className="text-lg font-semibold">Record sleep hours</h3>
                        <p className="mt-2 text-sm text-slate-600">How many hours did you sleep last night?</p>
                        <div className="mt-4">
                            <input type="number" min="0" max="24" value={sleepHours ?? ''} onChange={(e) => setSleepHours(e.target.value ? Number(e.target.value) : null)} className="w-full rounded-md border px-3 py-2" />
                        </div>
                        <div className="mt-4 flex justify-end gap-2">
                            <button type="button" onClick={() => setSleepHours(null)} className="rounded-full border px-4 py-2">Clear</button>
                            <button type="submit" className="rounded-full bg-emerald-600 px-4 py-2 text-white">Save</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

export default Dashboard;
