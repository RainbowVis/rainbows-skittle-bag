// ---------- Constants ----------
const MAX_LEVELS = 39;

// ---------- Lookups ----------
const enchById = (id) => ENCHANTS.find((e) => e.id === id);

// ---------- Work Penalty ----------
const penalty = (uses) => 2 ** uses - 1;

// ---------- Builder ----------
function makeItem(itmeId) {
    return { isBook: false, item: itmeId, uses: 0, ench: {} };
}

function makeBook(enchId, level) {
    return { isBook: true, uses: 0, ench: { [enchId]: level } };
}

// ---------- Core ----------
// target     = the item in the LEFT slot (its type is kept)
// sacrifice  = the item in the RIGHT slot (gets consumed)
function combine(target, sacrifice) {
    let cost = penalty(target.uses) + penalty(sacrifice.uses);

    const result = {
        isBook: target.isBook,
        item: target.item,
        uses: Math.max(target.uses, sacrifice.uses) + 1,
        ench: { ...target.ench }
    };

    for (const [id, level] of Object.entries(sacrifice.ench)) {
        const e = enchById(id);
        const have = target.ench[id] || 0;

        let finalLevel = level;
        if (have === level) finalLevel = Math.min(level + 1, e.max);
        else if (have > level) finalLevel = have;

        result.ench[id] = finalLevel;
        cost += (sacrifice.isBook ? bookMult(e) : e.mult) * finalLevel;
    }

    return { cost, result, tooExpensive: cost > MAX_LEVELS };
}
