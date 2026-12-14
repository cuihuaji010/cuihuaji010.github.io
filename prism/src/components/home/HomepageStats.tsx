'use client';

import { useEffect, useState } from 'react';
import { HeartIcon, UsersIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

const API = 'https://abacus.jasoncameron.dev';
const HOST = 'cuihuaji010.github.io';
const METRICS = ['likes', 'visitors'] as const;
type Metric = typeof METRICS[number];

function counterPath(metric: Metric) {
    const namespace = window.location.hostname === HOST ? HOST : `${HOST}-preview`;
    return `${namespace}/homepage-${metric}-v1`;
}

function readValue(payload: { value?: unknown }) {
    const value = payload?.value;
    return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

async function requestCount(metric: Metric, action: 'get' | 'hit') {
    const response = await fetch(`${API}/${action}/${counterPath(metric)}`, {
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(10000),
    });
    const payload = await response.json();
    if (action === 'get' && response.status === 404 && payload?.error === 'Key not found') return 0;
    const value = readValue(payload);
    if (!response.ok || value === null) throw new Error('Counter request failed');
    return value;
}

function recorded(metric: Metric) {
    try {
        return localStorage.getItem(`homepage-counted/${counterPath(metric)}`) === 'true';
    } catch {
        return false;
    }
}

async function countOnce(metric: Metric) {
    const key = `homepage-counted/${counterPath(metric)}`;
    const record = async () => {
        if (recorded(metric)) return requestCount(metric, 'get');
        const value = await requestCount(metric, 'hit');
        try {
            localStorage.setItem(key, 'true');
        } catch {
            // The count still works when local storage is unavailable.
        }
        return value;
    };
    return navigator.locks ? navigator.locks.request(key, record) : record();
}

let visitRequest: Promise<number> | undefined;

function recordVisit() {
    visitRequest ??= countOnce('visitors').catch((error) => {
        visitRequest = undefined;
        throw error;
    });
    return visitRequest;
}

export default function HomepageStats({ chinese }: { chinese: boolean }) {
    const [counts, setCounts] = useState<Record<Metric, number | null>>({ likes: null, visitors: null });
    const [liked, setLiked] = useState(false);
    const [pending, setPending] = useState(false);
    const [likeFailed, setLikeFailed] = useState(false);

    function showCount(metric: Metric, value: number) {
        setCounts((current) => ({ ...current, [metric]: Math.max(current[metric] ?? 0, value) }));
    }

    useEffect(() => {
        let active = true;
        const receive = (metric: Metric, value: number) => {
            if (active) showCount(metric, value);
        };
        const refresh = () => {
            if (document.visibilityState === 'hidden') return;
            setLiked(recorded('likes'));
            for (const metric of METRICS) {
                requestCount(metric, 'get').then((value) => receive(metric, value)).catch(() => {});
            }
        };

        refresh();
        recordVisit().then((value) => receive('visitors', value)).catch(() => {});
        const streams = METRICS.map((metric) => {
            const stream = new EventSource(`${API}/stream/${counterPath(metric)}`);
            stream.onmessage = ({ data }) => {
                try {
                    const value = readValue(JSON.parse(data));
                    if (value !== null) receive(metric, value);
                } catch {
                    // The next update can recover an invalid event.
                }
            };
            return stream;
        });
        const timer = window.setInterval(refresh, 30000);
        document.addEventListener('visibilitychange', refresh);

        return () => {
            active = false;
            streams.forEach((stream) => stream.close());
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', refresh);
        };
    }, []);

    async function like() {
        if (liked || pending) return;
        setPending(true);
        setLikeFailed(false);
        try {
            showCount('likes', await countOnce('likes'));
            setLiked(true);
        } catch {
            setLikeFailed(true);
        } finally {
            setPending(false);
        }
    }

    const number = new Intl.NumberFormat(chinese ? 'zh-CN' : 'en');
    const format = (value: number | null) => value === null ? '–' : number.format(value);
    const likeLabel = chinese ? (liked ? '已点赞' : '点赞') : (liked ? 'Liked' : 'Like');
    const visitorLabel = chinese ? '访客' : 'Visitors';

    return (
        <div className="text-center text-sm text-neutral-600">
            <div className="inline-flex max-w-full items-center justify-center gap-3 whitespace-nowrap tabular-nums">
                <button
                    type="button"
                    onClick={like}
                    disabled={pending || liked}
                    aria-pressed={liked}
                    aria-busy={pending}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-neutral-200 px-3 font-medium enabled:cursor-pointer enabled:hover:border-rose-200 enabled:hover:bg-rose-50 aria-pressed:border-rose-200 aria-pressed:bg-rose-50 aria-pressed:text-rose-700"
                >
                    {liked ? <HeartSolidIcon className="h-4 w-4" aria-hidden="true" /> : <HeartIcon className="h-4 w-4" aria-hidden="true" />}
                    <span>{likeLabel}</span>
                    <span aria-live="polite">{format(counts.likes)}</span>
                </button>
                <span className="inline-flex items-center gap-1.5" title={chinese ? '按浏览器去重' : 'Counted once per browser'}>
                    <UsersIcon className="h-4 w-4" aria-hidden="true" />
                    {visitorLabel} <span>{format(counts.visitors)}</span>
                </span>
            </div>
            {likeFailed && <p role="status" className="mt-2 text-rose-700">{chinese ? '点赞未能确认，请稍后重试。' : 'Could not confirm your like. Please try again.'}</p>}
        </div>
    );
}
