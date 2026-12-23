// Generator config MMOItems, MythicMobs dan Nexo. Daftar pilihannya ada di data.js
const D = window.DATA;
const q = v => "'" + String(v).replace(/[\r\n]+/g, ' ').replace(/'/g, "''") + "'";
const safe = s => (/: | #|^[\s'"&*!|>%@`{}\[\],?-]|:$/.test(s) ? q(s) : s); // baris list YAML
const ident = (v, fallback) => String(v).trim().replace(/[^A-Za-z0-9_-]/g, '_') || fallback;
const num = v => { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; };
const lines = v => String(v).split('\n').map(l => l.trim()).filter(Boolean);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

// ---- daftar saran untuk kolom ketik-cari ----
const OPTIONS = {};
function datalist(id, rows) {
  OPTIONS[id] = rows.map(r => Array.isArray(r) ? [r[0], r[2] || ''] : [r, '']);
}
datalist('dl-mechanic', D.mechanics);
datalist('dl-condition', D.conditions);
datalist('dl-targeter', D.targeters);
datalist('dl-trigger', D.triggers);
datalist('dl-mode', D.modes);
datalist('dl-ability', D.abilities);
datalist('dl-type', D.types);
datalist('dl-stat', D.stats.map(s => s[0]));
datalist('dl-material', ['NETHERITE_SWORD', 'NETHERITE_AXE', 'NETHERITE_PICKAXE', 'NETHERITE_HELMET', 'NETHERITE_CHESTPLATE', 'NETHERITE_LEGGINGS', 'NETHERITE_BOOTS', 'MACE', 'TRIDENT', 'BOW', 'CROSSBOW', 'SHIELD', 'ELYTRA', 'PAPER', 'PLAYER_HEAD', 'STICK', 'BLAZE_ROD', 'FEATHER', 'DIAMOND_SWORD', 'IRON_SWORD']);
datalist('dl-entity', ['ZOMBIE', 'SKELETON', 'WITHER_SKELETON', 'HUSK', 'DROWNED', 'STRAY', 'SPIDER', 'CAVE_SPIDER', 'CREEPER', 'ENDERMAN', 'BLAZE', 'GHAST', 'PIGLIN_BRUTE', 'VINDICATOR', 'EVOKER', 'PILLAGER', 'RAVAGER', 'IRON_GOLEM', 'WARDEN', 'PHANTOM', 'VEX', 'WOLF', 'ARMOR_STAND', 'PLAYER']);
datalist('dl-enchant', ['sharpness', 'smite', 'bane_of_arthropods', 'fire_aspect', 'knockback', 'looting', 'sweeping_edge', 'unbreaking', 'mending', 'efficiency', 'fortune', 'silk_touch', 'protection', 'fire_protection', 'blast_protection', 'projectile_protection', 'thorns', 'feather_falling', 'power', 'punch', 'flame', 'infinity', 'density', 'breach', 'wind_burst']);

// ---- dropdown pencarian (pengganti daftar bawaan browser) ----
const pop = el('div', { className: 'menu-pop', hidden: true });
document.body.append(pop);
let owner = null, active = -1, matches = [];
const LIMIT = 80;

function openMenu(input, filter) {
  owner = input;
  const term = filter.trim().toLowerCase();
  const all = OPTIONS[input.dataset.list];
  // yang diawali teks ketikan muncul lebih dulu
  matches = term ? [...all.filter(o => o[0].toLowerCase().startsWith(term)), ...all.filter(o => !o[0].toLowerCase().startsWith(term) && o[0].toLowerCase().includes(term))] : all;
  active = -1;
  pop.replaceChildren(...matches.slice(0, LIMIT).map(([value, note], i) => {
    const item = el('div', { className: 'opt' }, el('b', { textContent: value }), ...(note ? [el('small', { textContent: note })] : []));
    item.addEventListener('mousedown', e => { e.preventDefault(); pick(i); });
    return item;
  }));
  if (matches.length > LIMIT) pop.append(el('div', { className: 'more', textContent: '+' + (matches.length - LIMIT) + ' …' }));
  pop.hidden = !matches.length;
  pop.scrollTop = 0;
  place();
}
function place() {
  if (pop.hidden || !owner) return;
  const r = owner.getBoundingClientRect();
  const width = Math.min(Math.max(r.width, 270), document.documentElement.clientWidth - 16);
  pop.style.width = width + 'px';
  pop.style.left = Math.max(8, Math.min(r.left, document.documentElement.clientWidth - width - 8)) + window.scrollX + 'px';
  // buka ke atas kalau ruang di bawah sempit
  const up = window.innerHeight - r.bottom < 280 && r.top > window.innerHeight - r.bottom;
  pop.style.top = (up ? r.top - pop.offsetHeight - 4 : r.bottom + 4) + window.scrollY + 'px';
}
function closeMenu() { pop.hidden = true; owner = null; }
function pick(i) {
  const input = owner;
  if (!input || !matches[i]) return;
  input.value = matches[i][0];
  closeMenu();
  input.dispatchEvent(new Event('input', { bubbles: true }));
  closeMenu();
}
const isCombo = node => node instanceof HTMLInputElement && node.dataset.list;
document.addEventListener('focusin', e => { if (isCombo(e.target)) openMenu(e.target, ''); });
document.addEventListener('click', e => { if (isCombo(e.target) && pop.hidden) openMenu(e.target, ''); });
document.addEventListener('focusout', e => { if (e.target === owner) closeMenu(); });
document.addEventListener('input', e => { if (isCombo(e.target) && document.activeElement === e.target) openMenu(e.target, e.target.value); });
document.addEventListener('keydown', e => {
  if (pop.hidden) return;
  const shown = pop.querySelectorAll('.opt');
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    active = (active + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length;
    shown.forEach((o, i) => o.classList.toggle('on', i === active));
    shown[active].scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'Enter') { e.preventDefault(); pick(active < 0 ? 0 : active); }
  else if (e.key === 'Escape' || e.key === 'Tab') closeMenu();
});
window.addEventListener('resize', place);

// ---- kolom isian ----
function control([name, label, type, value = '', extra = {}]) {
  let input;
  if (type === 'select') { input = el('select', { name }, ...extra.options.map(o => el('option', { value: o, textContent: o }))); input.value = value; }
  else if (type === 'textarea') input = el('textarea', { name, rows: extra.rows || 3, value });
  else if (type === 'checkbox') input = el('input', { name, type, checked: !!value });
  else {
    input = el('input', { name, type: type === 'number' ? 'number' : 'text', value });
    if (type === 'number') input.step = 'any';
    if (extra.list) { input.dataset.list = extra.list; input.classList.add('combo'); }
    input.autocomplete = 'off';
  }
  if (extra.placeholder) input.placeholder = extra.placeholder;
  return input;
}
function field(def) {
  const [, label, type, , extra = {}] = def;
  const input = control(def), text = el('span', { textContent: label });
  const wrap = el('label', { className: (type === 'checkbox' ? 'check' : '') + (extra.wide ? ' wide' : '') });
  if (type === 'checkbox') wrap.append(input, text); else wrap.append(text, input);
  return wrap;
}

// ---- baris berulang (mechanic, stat, ability, ...) ----
function makeRows(spec) {
  const body = el('div', { className: 'rows' });
  const box = el('div', { className: 'group wide' });
  const add = (values = {}) => {
    const row = el('div', { className: 'row' });
    const cols = el('div', { className: 'cols' });
    const inputs = {};
    for (const def of spec.cols) {
      const [name, label, type, value, extra = {}] = def;
      inputs[name] = control([name, label, type, values[name] !== undefined ? values[name] : value, { placeholder: label, ...extra }]);
      inputs[name].title = label;
      inputs[name].dataset.col = name;
      if (extra.wide) inputs[name].classList.add('wide');
      cols.append(inputs[name]);
    }
    const remove = el('button', { type: 'button', className: 'del', textContent: '×', title: 'Remove' });
    remove.addEventListener('click', () => { row.remove(); render(); });
    row.append(cols, remove);
    if (spec.hint) {
      const hint = el('div', { className: 'hint' });
      const update = () => spec.hint(inputs, hint);
      row.append(hint);
      row.addEventListener('input', update);
      update();
    }
    body.append(row);
    return row;
  };
  const button = el('button', { type: 'button', className: 'add', textContent: spec.add });
  button.addEventListener('click', () => { add(); render(); });
  box.append(el('h4', { textContent: spec.label }), body, button);
  return {
    box,
    set(list) { body.replaceChildren(); list.forEach(add); },
    get() { return [...body.children].map(r => Object.fromEntries([...r.querySelectorAll('[data-col]')].map(i => [i.dataset.col, i.value.trim()]))); }
  };
}

// keterangan + tombol opsi untuk mechanic / condition yang dipilih
function optionHint(kind, nameKey, optionKey) {
  return (inputs, hint) => {
    const typed = inputs[nameKey].value.trim().toLowerCase();
    const found = D[kind].find(x => x[0].toLowerCase() === typed || x[1].toLowerCase().split(',').includes(typed));
    if (hint.dataset.name === (found ? found[0] : '')) return;
    hint.dataset.name = found ? found[0] : '';
    hint.replaceChildren();
    if (!found) return;
    if (found[2]) hint.append(el('p', { textContent: found[2] }));
    for (const p of found[3].split(',').filter(Boolean).slice(0, 14)) {
      const chip = el('button', { type: 'button', textContent: p });
      chip.addEventListener('click', () => {
        const target = inputs[optionKey];
        target.value += (target.value ? ';' : '') + p + '=';
        target.focus();
        render();
      });
      hint.append(chip);
    }
  };
}

const skillLine = m => {
  if (!m.mechanic) return '';
  let s = m.mechanic + (m.options ? '{' + m.options.replace(/^\{|\}$/g, '') + '}' : '');
  if (m.targeter) s += ' @' + m.targeter.replace(/^@/, '') + (m.targs ? '{' + m.targs.replace(/^\{|\}$/g, '') + '}' : '');
  if (m.trigger) s += ' ~' + m.trigger.replace(/^~/, '') + (/^ontimer$/i.test(m.trigger.replace(/^~/, '')) && m.interval ? ':' + m.interval : '');
  if (m.chance) s += ' ' + m.chance;
  return safe(s);
};
const conditionLine = c => c.condition ? safe(c.condition + (c.options ? '{' + c.options.replace(/^\{|\}$/g, '') + '}' : '') + ' ' + c.value) : '';
const section = (key, list) => list.filter(Boolean).length ? ['  ' + key + ':', ...list.filter(Boolean).map(l => '  - ' + l)] : [];

const mechanicCols = trigger => [
  ['mechanic', 'mechanic', 'text', '', { list: 'dl-mechanic' }], ['options', 'options  a=1;b=2', 'text', ''],
  ['targeter', 'targeter', 'text', '', { list: 'dl-targeter' }], ['targs', 'targeter options', 'text', ''],
  ...(trigger ? [['trigger', 'trigger', 'text', '', { list: 'dl-trigger' }], ['interval', 'timer ticks', 'number', '']] : []),
  ['chance', 'chance 0-1', 'number', '']
];
const conditionRows = (label, add) => ({ label, add, hint: optionHint('conditions', 'condition', 'options'), cols: [
  ['condition', 'condition', 'text', '', { list: 'dl-condition' }], ['options', 'options', 'text', ''], ['value', 'value', 'select', 'true', { options: ['true', 'false', 'cancel'] }]
] });

// ---- definisi tiap generator ----
const TOOLS = {
  item: {
    title: 'MMOItems item',
    fields: [
      ['id', 'Item ID', 'text', 'FLAME_BLADE'], ['type', 'Item type', 'text', 'SWORD', { list: 'dl-type' }],
      ['material', 'Material', 'text', 'NETHERITE_SWORD', { list: 'dl-material' }], ['cmd', 'Custom model data', 'number', 1001],
      ['name', 'Display name', 'text', '&c&lFlame Blade', { wide: true }],
      ['lore', 'Lore (one line each)', 'textarea', '&7Forged in fire.\n&6Legendary', { wide: true }]
    ],
    rows: {
      stats: { label: 'Stats', add: '+ Add stat', cols: [['stat', 'stat', 'text', '', { list: 'dl-stat' }], ['value', 'value', 'text', '']] },
      enchants: { label: 'Enchants', add: '+ Add enchant', cols: [['enchant', 'enchant', 'text', '', { list: 'dl-enchant' }], ['level', 'level', 'number', 1]] },
      abilities: { label: 'Abilities', add: '+ Add ability', cols: [
        ['ability', 'ability', 'text', '', { list: 'dl-ability' }], ['mode', 'trigger', 'text', 'RIGHT_CLICK', { list: 'dl-mode' }],
        ['cooldown', 'cooldown', 'number', ''], ['damage', 'damage', 'number', ''], ['extra', 'other modifiers  radius=4;duration=3', 'text', '', { wide: true }]
      ] }
    },
    file: v => 'MMOItems/item/' + (v.type || 'sword').toLowerCase().replace(/[^a-z0-9_]/g, '') + '.yml',
    yaml(v) {
      const out = [ident(v.id, 'MY_ITEM').toUpperCase() + ':', '  base:', '    material: ' + ident(v.material, 'STONE').toUpperCase(), '    name: ' + q(v.name)];
      if (num(v.cmd)) out.push('    custom-model-data: ' + num(v.cmd));
      const kinds = Object.fromEntries(D.stats);
      for (const s of v.stats) {
        const key = ident(s.stat, '').toLowerCase();
        if (!key || s.value === '') continue;
        const kind = kinds[key] || (isNaN(s.value) ? 'text' : 'number');
        if (kind === 'list') out.push('    ' + key + ':', ...s.value.split(',').map(x => '    - ' + q(x.trim())));
        else if (kind === 'boolean') out.push('    ' + key + ': ' + (/^(false|no|0)$/i.test(s.value) ? 'false' : 'true'));
        else if (kind === 'number') out.push('    ' + key + ': ' + num(s.value));
        else out.push('    ' + key + ': ' + q(s.value));
      }
      if (lines(v.lore).length) out.push('    lore:', ...lines(v.lore).map(l => '    - ' + q(l)));
      const ench = v.enchants.filter(e => e.enchant);
      if (ench.length) out.push('    enchants:', ...ench.map(e => '      ' + ident(e.enchant, '').toLowerCase() + ': ' + (num(e.level) || 1)));
      const abs = v.abilities.filter(a => a.ability);
      if (abs.length) out.push('    ability:');
      abs.forEach((a, i) => {
        out.push('      ability' + (i + 1) + ':', '        type: ' + ident(a.ability, '').toUpperCase(), '        mode: ' + ident(a.mode, 'RIGHT_CLICK').toUpperCase());
        if (a.cooldown !== '') out.push('        cooldown: ' + num(a.cooldown));
        if (a.damage !== '') out.push('        damage: ' + num(a.damage));
        for (const pair of a.extra.split(';')) {
          const [k, n] = pair.split('=');
          if (k && n !== undefined && !isNaN(parseFloat(n))) out.push('        ' + ident(k, '').toLowerCase() + ': ' + num(n));
        }
      });
      return out.join('\n');
    },
    preview(v) {
      const title = s => s.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      return [v.name, '', ...v.lore.split('\n').map(l => '&7' + l), '',
        ...v.stats.filter(s => s.stat && s.value !== '').map(s => '&a' + title(s.stat) + ': ' + s.value),
        ...v.enchants.filter(e => e.enchant).map(e => '&9' + title(e.enchant) + ' ' + e.level),
        ...v.abilities.filter(a => a.ability).flatMap(a => ['', '&6Ability: ' + title(a.ability.toLowerCase()) + ' &e(' + a.mode.replace(/_/g, ' ') + ')', ...(a.cooldown ? ['&8Cooldown: ' + a.cooldown + 's'] : [])])];
    },
    presets: {
      'Flame Blade': { id: 'FLAME_BLADE', type: 'SWORD', material: 'NETHERITE_SWORD', name: '&c&lFlame Blade', lore: '&7Forged in fire.\n&6Legendary',
        stats: [{ stat: 'attack-damage', value: 12 }, { stat: 'attack-speed', value: 1.6 }, { stat: 'critical-strike-chance', value: 10 }, { stat: 'unbreakable', value: 'true' }],
        enchants: [{ enchant: 'fire_aspect', level: 2 }], abilities: [{ ability: 'FIREBOLT', mode: 'RIGHT_CLICK', cooldown: 8, damage: 12 }] },
      'Frost Axe': { id: 'FROST_AXE', type: 'AXE', material: 'NETHERITE_AXE', name: '&b&lFrost Axe', lore: '&7Cold to the touch.\n&dEpic',
        stats: [{ stat: 'attack-damage', value: 16 }, { stat: 'attack-speed', value: 0.9 }, { stat: 'lifesteal', value: 5 }],
        enchants: [{ enchant: 'sharpness', level: 4 }], abilities: [{ ability: 'FROZEN_AURA', mode: 'SHIFT_RIGHT_CLICK', cooldown: 20 }] },
      'Guardian Plate': { id: 'GUARDIAN_PLATE', type: 'ARMOR', material: 'NETHERITE_CHESTPLATE', name: '&a&lGuardian Plate', lore: '&7Stands its ground.\n&9Rare',
        stats: [{ stat: 'armor', value: 10 }, { stat: 'armor-toughness', value: 4 }, { stat: 'max-health', value: 8 }, { stat: 'knockback-resistance', value: 0.2 }],
        enchants: [{ enchant: 'protection', level: 4 }], abilities: [] }
    }
  },
  skill: {
    title: 'MythicMobs skill',
    fields: [['id', 'Skill name', 'text', 'FlameBurst'], ['cooldown', 'Cooldown (seconds)', 'number', 5]],
    rows: {
      conditions: conditionRows('Caster conditions', '+ Add condition'),
      targetconditions: conditionRows('Target conditions', '+ Add condition'),
      mechanics: { label: 'Mechanics (run from top to bottom)', add: '+ Add mechanic', hint: optionHint('mechanics', 'mechanic', 'options'), cols: mechanicCols(false) }
    },
    file: () => 'MythicMobs/skills/skills.yml',
    yaml(v) {
      return [ident(v.id, 'MySkill') + ':', ...(num(v.cooldown) ? ['  Cooldown: ' + num(v.cooldown)] : []),
        ...section('Conditions', v.conditions.map(conditionLine)), ...section('TargetConditions', v.targetconditions.map(conditionLine)),
        ...section('Skills', v.mechanics.map(skillLine))].join('\n');
    },
    preview(v) {
      return ['&e&l' + ident(v.id, 'MySkill'), '&8Cooldown: ' + num(v.cooldown) + 's', '',
        ...v.conditions.filter(c => c.condition).map(c => '&7If caster &f' + c.condition + ' &7is &f' + c.value),
        ...v.mechanics.filter(m => m.mechanic).map((m, i) => '&7' + (i + 1) + '. &b' + m.mechanic + (m.targeter ? ' &7on &d@' + m.targeter.replace(/^@/, '') : ''))];
    },
    presets: {
      'Flame Burst': { id: 'FlameBurst', cooldown: 5, conditions: [], targetconditions: [], mechanics: [
        { mechanic: 'sound', options: 's=entity.blaze.shoot;v=1;p=1', targeter: 'self' },
        { mechanic: 'effect:particles', options: 'p=flame;amount=80;hS=2;vS=0.5;speed=0.05', targeter: 'self' },
        { mechanic: 'damage', options: 'amount=8', targeter: 'EntitiesInRadius', targs: 'r=4' },
        { mechanic: 'ignite', options: 'ticks=60', targeter: 'EntitiesInRadius', targs: 'r=4' }] },
      'Frost Nova': { id: 'FrostNova', cooldown: 8, conditions: [], targetconditions: [{ condition: 'livinginline', value: 'false' }], mechanics: [
        { mechanic: 'effect:particlering', options: 'particle=snowflake;radius=5;points=40', targeter: 'self' },
        { mechanic: 'damage', options: 'amount=6', targeter: 'EntitiesInRadius', targs: 'r=5' },
        { mechanic: 'potion', options: 'type=SLOWNESS;duration=60;level=1', targeter: 'EntitiesInRadius', targs: 'r=5' }] },
      'Fire Bolt': { id: 'FireBolt', cooldown: 3, conditions: [], targetconditions: [], mechanics: [
        { mechanic: 'projectile', options: 'onTick=FireBolt_Tick;onHit=FireBolt_Hit;v=16;i=1;hR=1;vR=1;mr=30', targeter: 'forward', targs: 'f=20' }] }
    }
  },
  mob: {
    title: 'MythicMobs mob',
    fields: [
      ['id', 'Mob name', 'text', 'FlameGuard'], ['type', 'Mob type', 'text', 'WITHER_SKELETON', { list: 'dl-entity' }],
      ['name', 'Display name', 'text', '&c&lFlame Guard', { wide: true }], ['health', 'Health', 'number', 500], ['damage', 'Damage', 'number', 12],
      ['armor', 'Armor', 'number', 8], ['faction', 'Faction', 'text', ''],
      ['move', 'Movement speed', 'number', 0.28], ['follow', 'Follow range', 'number', 32], ['knockres', 'Knockback resistance (0-1)', 'number', ''],
      ['color', 'Boss bar color', 'select', 'RED', { options: ['RED', 'PURPLE', 'BLUE', 'GREEN', 'YELLOW', 'PINK', 'WHITE'] }],
      ['bar', 'Boss bar', 'checkbox', true], ['despawn', 'Despawn when far', 'checkbox', false], ['silent', 'Silent', 'checkbox', false], ['noother', 'Block vanilla drops', 'checkbox', true],
      ['equip', 'Equipment (item SLOT, one per line)', 'textarea', 'NETHERITE_SWORD HAND', { wide: true }],
      ['drops', 'Drops (item amount chance, one per line)', 'textarea', 'exp 50 1\nDIAMOND 1-3 0.5', { wide: true }]
    ],
    rows: { skills: { label: 'Skills', add: '+ Add skill', hint: optionHint('mechanics', 'mechanic', 'options'), cols: mechanicCols(true) } },
    file: () => 'MythicMobs/mobs/mobs.yml',
    yaml(v) {
      const out = [ident(v.id, 'MyMob') + ':', '  Type: ' + ident(v.type, 'ZOMBIE').toUpperCase(), '  Display: ' + q(v.name), '  Health: ' + (num(v.health) || 20),
        '  Damage: ' + num(v.damage), '  Armor: ' + num(v.armor)];
      if (v.faction) out.push('  Faction: ' + ident(v.faction, ''));
      out.push('  Options:');
      if (v.move !== '') out.push('    MovementSpeed: ' + num(v.move));
      if (v.follow !== '') out.push('    FollowRange: ' + num(v.follow));
      if (v.knockres !== '') out.push('    KnockbackResistance: ' + num(v.knockres));
      out.push('    Despawn: ' + v.despawn, '    Silent: ' + v.silent, '    PreventOtherDrops: ' + v.noother);
      if (v.bar) out.push('  BossBar:', '    Enabled: true', '    Title: ' + q(v.name), '    Range: 30', '    Color: ' + v.color, '    Style: SEGMENTED_10');
      out.push(...section('Equipment', lines(v.equip).map(safe)), ...section('Drops', lines(v.drops).map(safe)), ...section('Skills', v.skills.map(skillLine)));
      return out.join('\n');
    },
    preview(v) {
      return [v.name, '', '&7Type: &f' + v.type, '&cHealth: ' + num(v.health), '&6Damage: ' + num(v.damage), '&9Armor: ' + num(v.armor), '',
        ...v.skills.filter(s => s.mechanic).map(s => '&b' + s.mechanic + (s.trigger ? ' &7' + s.trigger : '')),
        ...(lines(v.drops).length ? ['', '&eDrops:', ...lines(v.drops).map(d => '&7' + d)] : [])];
    },
    presets: {
      'Flame Guard': { id: 'FlameGuard', type: 'WITHER_SKELETON', name: '&c&lFlame Guard', health: 500, damage: 12, armor: 8, color: 'RED', skills: [
        { mechanic: 'skill', options: 's=FlameBurst', targeter: 'self', trigger: 'onTimer', interval: 100 },
        { mechanic: 'ignite', options: 'ticks=60', targeter: 'trigger', trigger: 'onAttack', chance: 0.3 }] },
      'Frost Golem': { id: 'FrostGolem', type: 'IRON_GOLEM', name: '&b&lFrost Golem', health: 1500, damage: 18, armor: 14, color: 'BLUE', equip: '', skills: [
        { mechanic: 'skill', options: 's=FrostNova', targeter: 'self', trigger: 'onDamaged', chance: 0.2 },
        { mechanic: 'message', options: 'm="The golem awakens!"', targeter: 'PlayersInRadius', targs: 'r=20', trigger: 'onSpawn' }] }
    }
  },
  nexo: {
    title: 'Nexo item',
    fields: [
      ['id', 'Item ID', 'text', 'flame_blade'], ['material', 'Material', 'text', 'NETHERITE_SWORD', { list: 'dl-material' }],
      ['name', 'Display name', 'text', '<red>Flame Blade', { wide: true }], ['texture', 'Texture path', 'text', 'mypack:item/flame_blade'], ['model', 'Model path (optional)', 'text', ''],
      ['parent', 'Parent model', 'select', 'item/handheld', { options: ['item/handheld', 'item/generated'] }], ['cmd', 'Custom model data', 'number', 1001],
      ['slot', 'Wearable slot', 'select', 'none', { options: ['none', 'HEAD', 'CHEST', 'LEGS', 'FEET', 'OFF_HAND'] }], ['stack', 'Max stack size', 'number', ''],
      ['lore', 'Lore (one line each)', 'textarea', '', { wide: true }], ['unbreakable', 'Unbreakable', 'checkbox', false]
    ],
    rows: {},
    file: () => 'Nexo/items/items.yml',
    yaml(v) {
      const path = s => s.trim().toLowerCase().replace(/[^a-z0-9_.:\/-]/g, '_');
      const out = [ident(v.id, 'my_item').toLowerCase() + ':', '  itemname: ' + q(v.name), '  material: ' + ident(v.material, 'PAPER').toUpperCase()];
      if (lines(v.lore).length) out.push('  lore:', ...lines(v.lore).map(l => '  - ' + q(l)));
      if (v.unbreakable) out.push('  unbreakable: true');
      if (v.slot !== 'none' || num(v.stack)) {
        out.push('  Components:');
        if (num(v.stack)) out.push('    max_stack_size: ' + num(v.stack));
        if (v.slot !== 'none') out.push('    equippable:', '      slot: ' + v.slot);
      }
      out.push('  Pack:');
      if (v.model.trim()) out.push('    model: ' + path(v.model));
      else out.push('    generate_model: true', '    parent_model: ' + v.parent, '    texture: ' + path(v.texture));
      if (num(v.cmd)) out.push('    custom_model_data: ' + Math.round(num(v.cmd)));
      return out.join('\n');
    },
    preview(v) { return [v.name.replace(/<[^>]*>/g, ''), '', ...lines(v.lore).map(l => '&7' + l.replace(/<[^>]*>/g, '')), '&8' + v.material]; },
    presets: {
      'Sword': { id: 'flame_blade', material: 'NETHERITE_SWORD', name: '<red>Flame Blade', texture: 'mypack:item/flame_blade', parent: 'item/handheld', slot: 'none' },
      'Hat': { id: 'star_crown', material: 'PAPER', name: '<yellow>Star Crown', model: 'mypack:item/star_crown', slot: 'HEAD', stack: 1 }
    }
  }
};

// ---- bangun tampilan ----
const out = document.getElementById('yaml');
const preview = document.getElementById('preview');
const tabs = document.querySelector('.tabs');
const holder = document.querySelector('.forms');
const presetBox = document.querySelector('.presets');
const tool$ = document.querySelector('.tool');
const reference = document.querySelector('.reference');
const forms = {}, groups = {};
let tab = TOOLS[location.hash.slice(1)] || location.hash === '#reference' ? location.hash.slice(1) : 'item';

for (const [key, tool] of [...Object.entries(TOOLS), ['reference', { title: 'Reference' }]]) {
  const button = el('button', { type: 'button', className: 'btn', textContent: tool.title });
  button.dataset.tab = key;
  button.addEventListener('click', () => { tab = key; history.replaceState(null, '', '#' + key); select(); });
  tabs.append(button);
  if (!tool.fields) continue;
  const grid = el('div', { className: 'fields' }, ...tool.fields.map(field));
  groups[key] = {};
  for (const [name, spec] of Object.entries(tool.rows)) { groups[key][name] = makeRows(spec); grid.append(groups[key][name].box); }
  const form = el('form', { className: 'card' }, grid);
  form.addEventListener('input', render);
  form.addEventListener('change', render);
  form.addEventListener('submit', e => e.preventDefault());
  holder.append(form);
  forms[key] = form;
}

function fill(key, preset) {
  const tool = TOOLS[key];
  for (const [name, , type, value] of tool.fields) {
    const input = forms[key].elements.namedItem(name);
    const next = preset[name] !== undefined ? preset[name] : (name === 'model' || name === 'stack' ? '' : value);
    if (type === 'checkbox') input.checked = !!next; else input.value = next;
  }
  for (const [name, group] of Object.entries(groups[key])) group.set(preset[name] || []);
}

function values(key) {
  const v = {};
  for (const [name, , type] of TOOLS[key].fields) {
    const input = forms[key].elements.namedItem(name);
    v[name] = type === 'checkbox' ? input.checked : input.value;
  }
  for (const [name, group] of Object.entries(groups[key])) v[name] = group.get();
  return v;
}

// warna &0-&f seperti di game
const COLORS = { 0:'#000', 1:'#00a', 2:'#0a0', 3:'#0aa', 4:'#a00', 5:'#a0a', 6:'#fa0', 7:'#aaa', 8:'#666', 9:'#77f', a:'#5f5', b:'#5ff', c:'#f55', d:'#f5f', e:'#ff5', f:'#fff' };
function mcLine(text) {
  if (!text.replace(/&[0-9a-flor]/gi, '').trim()) return el('div', { className: 'gap' });
  const line = el('div');
  let color = '#fff', bold = false;
  text.split(/(&[0-9a-flor])/i).forEach(part => {
    const code = /^&([0-9a-flor])$/i.exec(part);
    if (code) {
      const c = code[1].toLowerCase();
      if (COLORS[c]) { color = COLORS[c]; bold = false; } else if (c === 'l') bold = true;
      return;
    }
    if (!part) return;
    const span = el('span', { textContent: part });
    span.style.color = color;
    if (bold) span.style.fontWeight = '700';
    line.append(span);
  });
  return line;
}

function render() {
  if (!TOOLS[tab]) return;
  const tool = TOOLS[tab], v = values(tab);
  out.textContent = tool.yaml(v);
  preview.replaceChildren(...tool.preview(v).map(mcLine));
  document.getElementById('filename').textContent = tool.file(v);
}

function select() {
  const isRef = tab === 'reference';
  tool$.hidden = presetBox.hidden = isRef;
  reference.hidden = !isRef;
  for (const [key, form] of Object.entries(forms)) form.hidden = key !== tab;
  tabs.querySelectorAll('button').forEach(b => b.classList.toggle('primary', b.dataset.tab === tab));
  presetBox.querySelectorAll('button').forEach(b => b.remove());
  if (isRef) return searchReference();
  for (const [label, preset] of Object.entries(TOOLS[tab].presets)) {
    const b = el('button', { type: 'button', textContent: label });
    b.addEventListener('click', () => { fill(tab, preset); render(); });
    presetBox.append(b);
  }
  render();
}

// ---- tab Reference: cari semua mechanic, condition, dll ----
const LISTS = {
  Mechanics: D.mechanics, Conditions: D.conditions, Targeters: D.targeters.map(t => ['@' + t[0], t[1], t[2], t[3]]),
  Triggers: D.triggers.map(t => ['~on' + t.toLowerCase().replace(/(^|_)([a-z])/g, (m, a, c) => c.toUpperCase()), '', '', '']),
  Stats: D.stats.map(s => [s[0], '', s[1], '']), Abilities: D.abilities.map(a => [a, '', '', '']), 'Item types': D.types.map(a => [a, '', '', ''])
};
const kindSelect = document.getElementById('refkind');
const search = document.getElementById('refsearch');
kindSelect.append(...Object.keys(LISTS).map(k => el('option', { value: k, textContent: k + ' (' + LISTS[k].length + ')' })));
function searchReference() {
  const term = search.value.trim().toLowerCase();
  const found = LISTS[kindSelect.value].filter(x => !term || x.join(' ').toLowerCase().includes(term));
  document.getElementById('reflist').replaceChildren(...found.slice(0, 120).map(([name, aliases, description, params]) => el('article', { className: 'ref' },
    el('h4', { textContent: name + (aliases ? '  (' + aliases.replace(/,/g, ', ') + ')' : '') }),
    ...(description ? [el('p', { textContent: description })] : []),
    ...(params ? [el('code', { textContent: params.replace(/,/g, '  ') })] : []))));
  document.getElementById('refcount').textContent = Math.min(found.length, 120) + ' / ' + found.length;
}
search.addEventListener('input', searchReference);
kindSelect.addEventListener('change', searchReference);

document.getElementById('copyyaml').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
document.getElementById('download').addEventListener('click', () => {
  const link = el('a', { href: URL.createObjectURL(new Blob([out.textContent + '\n'], { type: 'text/yaml' })), download: TOOLS[tab].file(values(tab)).split('/').pop() });
  link.click();
  URL.revokeObjectURL(link.href);
});

for (const key of Object.keys(TOOLS)) fill(key, Object.values(TOOLS[key].presets)[0]);
select();
