const MIN_RADIUS = 0.3;
const CANDIDATES = 32;
const PHASE_WEIGHT = 3;

function createRandom(seed) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6D2B79F5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function randomPoint(random) {
    while (true) {
        const x = random() * 2 - 1;
        const y = random() * 2 - 1;
        const radius = Math.hypot(x, y);
        if (radius <= 1 && radius >= MIN_RADIUS) {
            return { x, y };
        }
    }
}

function phaseDistance(a, b) {
    const distance = Math.abs(a - b);
    return Math.min(distance, 1 - distance);
}

function shuffle(items, random) {
    for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
}

export function createTracks(count, sourceCount, seed = 7) {
    const random = createRandom(seed);
    const tracks = [];

    for (let index = 0; index < count; index++) {
        const phase = (index + 0.5) / count;
        let best = null;
        let bestScore = -1;

        for (let attempt = 0; attempt < CANDIDATES; attempt++) {
            const point = randomPoint(random);
            let score = Infinity;
            for (const track of tracks) {
                const spatial = Math.hypot(track.x - point.x, track.y - point.y);
                const temporal = phaseDistance(track.phase, phase) * PHASE_WEIGHT;
                score = Math.min(score, Math.hypot(spatial, temporal));
            }
            if (score > bestScore) {
                bestScore = score;
                best = point;
            }
        }
        tracks.push({ ...best, phase });
    }

    const sources = shuffle(Array.from({ length: count }, (_, index) => index % sourceCount), random);
    return tracks.map((track, index) => ({ ...track, source: sources[index] }));
}

export function entryTravel(time, velocity, duration, burst) {
    if (duration <= 0) {
        return 1 + velocity * time;
    }
    if (time >= duration) {
        return 1 + velocity * (time - duration);
    }
    const progress = time / duration;
    const linearShare = Math.min(velocity * duration, 1);
    const eased = 1 - Math.pow(1 - progress, 1 + burst / 25);
    return eased * (1 - linearShare) + progress * linearShare;
}

export function smoothstep(value) {
    const x = Math.min(Math.max(value, 0), 1);
    return x * x * (3 - 2 * x);
}
