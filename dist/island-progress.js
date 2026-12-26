/* Persistent island stamps have their own key, independent of the existing notebook. */
((scope) => {
  'use strict';
  const key = 'gemstone-tales:adventure:v1';
  const stationIds = Object.freeze(['amethyst','fluorite','pyrite']);
  const normalize = (values, allowed = stationIds) => [...new Set((Array.isArray(values) ? values : []).filter(id => typeof id === 'string' && allowed.includes(id)))];
  function read(storage, allowed = stationIds) {
    try {
      const value = JSON.parse(storage?.getItem(key) || 'null');
      return value?.version === 1 ? normalize(value.completed, allowed) : [];
    } catch { return []; }
  }
  function save(storage, completed, allowed = stationIds) {
    try {
      if (!storage) return false;
      storage.setItem(key, JSON.stringify({version:1,completed:normalize(completed, allowed)}));
      return true;
    } catch { return false; }
  }
  function canCollect(stationId, solvedId, step, allowed = stationIds) {
    return allowed.includes(stationId) && solvedId === stationId && step === 'quiz';
  }
  // Keep unfinished answers separate from earned stamps and notebook data.
  const trailKey = 'gemstone-tales:trail:v1';
  function readTrail(storage, allowed) {
    const trail = {last:null, drafts:{}};
    try {
      const data = JSON.parse(storage?.getItem(trailKey) || '{}');
      if (allowed.includes(data.last)) trail.last = data.last;
      for (const id of allowed) {
        const answers = data.drafts?.[id];
        if (Array.isArray(answers) && answers.length <= 2 &&
            answers.every(answer => Number.isInteger(answer) && answer >= 0 && answer < 3)) {
          trail.drafts[id] = answers;
        }
      }
    } catch { /* Ignore unreadable drafts without touching earned stamps. */ }
    return trail;
  }
  function saveTrail(storage, trail) {
    try {
      if (!storage) return false;
      storage.setItem(trailKey, JSON.stringify(trail));
      return true;
    } catch { return false; }
  }
  scope.GemIslandProgress = Object.freeze({key,stationIds,read,save,canCollect,trailKey,readTrail,saveTrail});
})(globalThis);
