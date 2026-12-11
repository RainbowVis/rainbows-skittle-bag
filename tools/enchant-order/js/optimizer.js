// ---------- Helper ----------
const ROMAN_NUMS = ['', 'I', 'II', 'III', 'IV', 'V'];

// ---------- Cheapest Entry ----------
function keepBest(table, uses, cost, how) {
    const old = table.get(uses);
    if (!old || cost < old.cost) table.set(uses, { cost, how });
}

// ---------- The Optimizer ----------
// itemId = e.g. 'sword'
// picks  = [{ id: 'sharpness', level: 5 }, ...]
// cap    = true -> skip any anvil step costing 40+ levels
function optimize(itemId, picks, cap = true) {
    const n = picks.length;
    const FULL = (1 << n) - 1;
    const limit = cap ? MAX_LEVELS : Infinity;

    // enchantCost[mask] = cost of using a BOOK holding every enchant in mask as the sacrifice
    const enchantCost = new Array(1 << n).fill(0);
    for (let mask = 1; mask <= FULL; mask++) {
        const low = mask & -mask;
        const i = 31 - Math.clz32(low);
        const e = enchById(picks[i].id);
        enchantCost[mask] = enchantCost[mask ^ low] + bookMult(e) * picks[i].level;
    }

    // Cheapest way to merge books together
    const books = new Array(1 << n).fill(null).map(() => new Map());
    for (let i = 0; i < n; i++) books[1 << i].set(0, { cost: 0, how: null });

    for (let mask = 1; mask <= FULL; mask++) {
        if ((mask & (mask - 1)) === 0) continue;
        for (let a = (mask - 1) & mask; a > 0; a = (a - 1) & mask) {
            const b = mask ^ a;
            for (const [ua, A] of books[a]) {
                for (const [ub, B] of books[b]) {
                    const step = penalty(ua) + penalty(ub) + enchantCost[b];
                    if (step > limit) continue;
                    keepBest(books[mask], Math.max(ua, ub) + 1, A.cost + B.cost + step, { a, ua, b, ub, step });
                }
            }
        }
    }

    // Adding books onto the item (one at a time)
    const items = new Array(1 << n).fill(null).map(() => new Map());
    items[0].set(0, { cost: 0, how: null });

    for (let mask = 1; mask <= FULL; mask++) {
        for (let s = mask; s > 0; s = (s - 1) & mask) {
            const prev = mask ^ s;
            for (const [up, A] of items[prev]) {
                for (const [ub, B] of books[s]) {
                    const step = penalty(up) + penalty(ub) + enchantCost[s];
                    if (step > limit) continue;
                    keepBest(items[mask], Math.max(up, ub) + 1, A.cost + B.cost + step, { prev, up, s, ub, step });
                }
            }
        }
    }

    // Picking the cheapest finished item
    let best = null, bestUses = 0;
    for (const [u, entry] of items[FULL]) {
        if (!best || entry.cost < best.cost) { best = entry; bestUses = u; }
    }
    if (!best) return null;

    // Turns the winning path into readable list of steps for enchanting
    const label = (mask) => picks
        .filter((_, i) => mask & (1 << i))
        .map((p) => `${enchById(p.id).name} ${ROMAN_NUMS[p.level]}`)
        .join(' + ');

    const picksOf = (mask) => picks.filter((_, i) => mask & (1 << i));
    
    const bookSteps = (mask, uses) => {
        const how = books[mask].get(uses).how;
        if (!how) return [];
        return [
            ...bookSteps(how.a, how.ua),
            ...bookSteps(how.b, how.ub),
            {
                left: `Book: ${label(how.a)}`,
                right: `Book: ${label(how.b)}`,
                cost: how.step,
                leftKind: 'book',
                leftEnch: picksOf(how.a),
                rightEnch: picksOf(how.b),
                resultKind: 'book',
                resultEnch: picksOf(how.a | how.b)
            }
        ];
    };

    const itemSteps = (mask, uses) => {
        const how = items[mask].get(uses).how;
        if (!how) return [];
        return [
            ...itemSteps(how.prev, how.up),
            ...bookSteps(how.s, how.ub),
            {
                left: how.prev ? `${ITEMS[itemId].name} (${label(how.prev)})` : ITEMS[itemId].name,
                right: `Book: ${label(how.s)}`,
                cost: how.step,
                leftKind: 'item',
                leftEnch: picksOf(how.prev),
                rightEnch: picksOf(how.s),
                resultKind: 'item',
                resultEnch: picksOf(how.prev | how.s)
            }
        ];
    };

    return {
        total: best.cost,
        uses: bestUses,
        steps: itemSteps(FULL, bestUses)
    };
}
