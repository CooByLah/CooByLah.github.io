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
datalist('dl-material', [...['NETHERITE', 'DIAMOND', 'IRON', 'GOLDEN', 'STONE', 'WOODEN'].flatMap(t => ['SWORD', 'AXE', 'PICKAXE', 'SHOVEL', 'HOE'].map(x => t + '_' + x)),
  ...['NETHERITE', 'DIAMOND', 'IRON', 'GOLDEN', 'CHAINMAIL', 'LEATHER'].flatMap(t => ['HELMET', 'CHESTPLATE', 'LEGGINGS', 'BOOTS'].map(x => t + '_' + x)),
  'MACE', 'TRIDENT', 'BOW', 'CROSSBOW', 'SHIELD', 'ELYTRA', 'PAPER', 'PLAYER_HEAD', 'STICK', 'BLAZE_ROD', 'FEATHER']);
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

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const titleCase = s => String(s).toLowerCase().replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
const enchantLines = list => list.filter(e => e.enchant).map(e => '&7' + titleCase(e.enchant) + ' ' + (ROMAN[num(e.level)] || e.level));
const vanillaLines = material => {
  const stats = vanillaStats(material);
  return stats.length ? ['', '&7When ' + (/HELMET|CHESTPLATE|LEGGINGS|BOOTS/i.test(material) ? 'Equipped' : 'in Main Hand') + ':', ...stats.map(s => { const [name, n] = s.split(': '); return '&2 ' + n + ' ' + name; })] : [];
};
const idLine = () => '';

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
      const out = [ident(v.id, 'MY_ITEM').toUpperCase() + ':', '  base:', '    material: ' + ident(v.material, 'STONE').toUpperCase(), '    name: ' + q(toLegacy(v.name))];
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
      if (lines(v.lore).length) out.push('    lore:', ...lines(v.lore).map(l => '    - ' + q(toLegacy(l))));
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
      const rank = s => { const i = STAT_ORDER.indexOf(s.stat.trim().toLowerCase()); return i < 0 ? STAT_ORDER.length : i; };
      const stats = v.stats.filter(s => s.stat && s.value !== '' && !/^(false|unbreakable)$/i.test(s.stat === 'unbreakable' ? s.stat : s.value))
        .sort((x, y) => rank(x) - rank(y)).map(s => {
          const format = STAT_LORE[s.stat.trim().toLowerCase()] || (/^true$/i.test(s.value) ? '&7■ ' + titleCase(s.stat) : '&7■ ' + titleCase(s.stat) + ': &f<plus>{value}');
          return format.replace('<plus>', num(s.value) > 0 ? '+' : '').replace('{value}', s.value).replace('{effect}', s.value);
        });
      const TRIGGER = { RIGHT_CLICK: 'R.Click', LEFT_CLICK: 'L.Click', SHIFT_RIGHT_CLICK: 'Sneak + R.Click', SHIFT_LEFT_CLICK: 'Sneak + L.Click', ON_HIT: 'On-Hit', ATTACK: 'On-Hit', DAMAGED: 'When-Hit', WHEN_HIT: 'When-Hit' };
      const abilities = v.abilities.filter(x => x.ability).flatMap(x => ['&8[&6' + (TRIGGER[x.mode] || titleCase(x.mode)) + '&8] &f&l' + titleCase(x.ability),
        ...(x.cooldown ? ['&7Cooldown: &f' + x.cooldown + 's'] : [])]);
      const lore = v.lore.split('\n').filter(l => l.trim()).map(l => '&7' + l);
      const block = list => list.length ? ['', ...list] : [];
      return [v.name, ...enchantLines(v.enchants), '&c' + titleCase(v.type), ...block(stats), ...block(abilities), ...block(lore), '', '&8minecraft:' + v.material.toLowerCase()];
    },
    presets: {
      'Flame Blade': { id: 'FLAME_BLADE', type: 'SWORD', material: 'NETHERITE_SWORD', name: '&c&lFlame Blade', lore: '&7Forged in fire.\n&6Legendary',
        stats: [{ stat: 'attack-damage', value: 12 }, { stat: 'attack-speed', value: 1.6 }, { stat: 'critical-strike-chance', value: 10 }, { stat: 'unbreakable', value: 'true' }],
        enchants: [{ enchant: 'fire_aspect', level: 2 }], abilities: [{ ability: 'FIREBOLT', mode: 'RIGHT_CLICK', cooldown: 8, damage: 12 }] },
      'Frost Axe': { id: 'FROST_AXE', type: 'AXE', material: 'NETHERITE_AXE', name: '&b&lFrost Axe', lore: '&7Cold to the touch.\n&dEpic',
        stats: [{ stat: 'attack-damage', value: 16 }, { stat: 'attack-speed', value: 0.9 }, { stat: 'lifesteal', value: 5 }],
        enchants: [{ enchant: 'sharpness', level: 4 }], abilities: [{ ability: 'FROZEN_AURA', mode: 'SHIFT_RIGHT_CLICK', cooldown: 20 }] },
      'Iron Axe': { id: 'IRON_CLEAVER', type: 'AXE', material: 'IRON_AXE', name: '&f&lIron Cleaver', lore: '&7A reliable starter axe.\n&aCommon',
        stats: [{ stat: 'attack-damage', value: 11 }, { stat: 'attack-speed', value: 0.9 }], enchants: [], abilities: [] },
      'Aurora Blade': { id: 'AURORA_BLADE', type: 'SWORD', material: 'NETHERITE_SWORD', name: '<gradient:#5ff0e4:#b46bff><bold>Aurora Blade</gradient>', lore: '&#9fe8ffLight from the north.\nrgb(255,170,0)Mythic',
        stats: [{ stat: 'attack-damage', value: 18 }, { stat: 'attack-speed', value: 1.7 }], enchants: [], abilities: [] },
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
      const out = [ident(v.id, 'MyMob') + ':', '  Type: ' + ident(v.type, 'ZOMBIE').toUpperCase(), '  Display: ' + q(toMythic(v.name)), '  Health: ' + (num(v.health) || 20),
        '  Damage: ' + num(v.damage), '  Armor: ' + num(v.armor)];
      if (v.faction) out.push('  Faction: ' + ident(v.faction, ''));
      out.push('  Options:');
      if (v.move !== '') out.push('    MovementSpeed: ' + num(v.move));
      if (v.follow !== '') out.push('    FollowRange: ' + num(v.follow));
      if (v.knockres !== '') out.push('    KnockbackResistance: ' + num(v.knockres));
      out.push('    Despawn: ' + v.despawn, '    Silent: ' + v.silent, '    PreventOtherDrops: ' + v.noother);
      if (v.bar) out.push('  BossBar:', '    Enabled: true', '    Title: ' + q(toMythic(v.name)), '    Range: 30', '    Color: ' + v.color, '    Style: SEGMENTED_10');
      out.push(...section('Equipment', lines(v.equip).map(safe)), ...section('Drops', lines(v.drops).map(safe)), ...section('Skills', v.skills.map(skillLine)));
      return out.join('\n');
    },
    preview(v) {
      return [v.name, '', '&7Type: &f' + v.type, '&cHealth: ' + num(v.health), '&6Damage: ' + num(v.damage), '&9Armor: ' + num(v.armor), '',
        ...v.skills.filter(s => s.mechanic).map(s => '&b' + s.mechanic + (s.trigger ? ' &7' + s.trigger : '')),
        ...(lines(v.drops).length ? ['', '&eDrops:', ...lines(v.drops).map(d => '&7' + d)] : [])];
    },
    presets: {
      'Flame Guard': { id: 'FlameGuard', type: 'WITHER_SKELETON', name: '&c&lFlame Guard', health: 500, damage: 12, armor: 8, color: 'RED', equip: 'NETHERITE_SWORD HAND\nNETHERITE_HELMET HEAD\nNETHERITE_CHESTPLATE CHEST\nNETHERITE_LEGGINGS LEGS\nNETHERITE_BOOTS FEET', skills: [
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
      const out = [ident(v.id, 'my_item').toLowerCase() + ':', '  itemname: ' + q(toMini(v.name)), '  material: ' + ident(v.material, 'PAPER').toUpperCase()];
      if (lines(v.lore).length) out.push('  lore:', ...lines(v.lore).map(l => '  - ' + q(toMini(l))));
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
    preview(v) { return [v.name, ...lines(v.lore).map(l => '&7' + l), idLine(v.material)]; },
    presets: {
      'Sword': { id: 'flame_blade', material: 'NETHERITE_SWORD', name: '<red>Flame Blade', texture: 'mypack:item/flame_blade', parent: 'item/handheld', slot: 'none' },
      'Hat': { id: 'star_crown', material: 'PAPER', name: '<yellow>Star Crown', model: 'mypack:item/star_crown', slot: 'HEAD', stack: 1 }
    }
  }
};

// ---- command vanilla (Java 1.21.5 ke atas) ----
const mcid = (v, fallback) => String(v).trim().toLowerCase().replace(/^minecraft:/, '').replace(/[^a-z0-9_]/g, '') || fallback;
const SELECTORS = ['@p', '@s', '@a', '@r'];
datalist('dl-attribute', ['attack_damage', 'attack_speed', 'max_health', 'movement_speed', 'armor', 'armor_toughness', 'knockback_resistance', 'attack_knockback', 'block_interaction_range', 'entity_interaction_range', 'scale', 'jump_strength', 'safe_fall_distance', 'step_height', 'gravity', 'luck', 'mining_efficiency', 'sweeping_damage_ratio']);
datalist('dl-effect', ['speed', 'haste', 'strength', 'regeneration', 'resistance', 'fire_resistance', 'water_breathing', 'night_vision', 'health_boost', 'absorption', 'saturation', 'jump_boost', 'invisibility', 'slow_falling', 'luck', 'conduit_power', 'dolphins_grace', 'hero_of_the_village', 'glowing', 'slowness', 'weakness', 'poison', 'wither', 'blindness', 'levitation']);
const effectRows = { label: 'Effects', add: '+ Add effect', cols: [['effect', 'effect', 'text', '', { list: 'dl-effect' }], ['level', 'level 1-256', 'number', 1], ['seconds', 'seconds', 'number', '', { placeholder: '∞ sec' }]] };

Object.assign(TOOLS, {
  give: {
    title: 'Give item (command)', command: true, file: () => 'Command block: /give',
    fields: [
      ['selector', 'Target', 'select', '@p', { options: SELECTORS }], ['count', 'Amount', 'number', 1],
      ['material', 'Material', 'text', 'NETHERITE_SWORD', { list: 'dl-material', wide: true }],
      ['name', 'Display name', 'text', '<gradient:#ff5555:#ffaa00><bold>God Sword</gradient>', { wide: true }],
      ['lore', 'Lore (one line each)', 'textarea', '&7Forged by an operator.', { wide: true }],
      ['unbreakable', 'Unbreakable', 'checkbox', true], ['glint', 'Enchant glint', 'checkbox', false]
    ],
    rows: {
      enchants: { label: 'Enchants (up to 255)', add: '+ Add enchant', cols: [['enchant', 'enchant', 'text', '', { list: 'dl-enchant' }], ['level', 'level', 'number', 10]] },
      attributes: { label: 'Attribute modifiers', add: '+ Add attribute', cols: [['attribute', 'attribute', 'text', '', { list: 'dl-attribute' }], ['amount', 'amount', 'number', ''], ['slot', 'slot', 'select', 'mainhand', { options: ['mainhand', 'offhand', 'hand', 'head', 'chest', 'legs', 'feet', 'armor', 'any'] }]] }
    },
    yaml(v) {
      const parts = [];
      if (v.name.trim()) parts.push('custom_name=' + toComponent(v.name));
      if (lines(v.lore).length) parts.push('lore=[' + lines(v.lore).map(toComponent).join(',') + ']');
      const ench = v.enchants.filter(e => e.enchant);
      if (ench.length) parts.push('enchantments={' + ench.map(e => mcid(e.enchant) + ':' + Math.max(1, Math.min(255, Math.round(num(e.level) || 1)))).join(',') + '}');
      const attrs = v.attributes.filter(a => a.attribute && a.amount !== '');
      if (attrs.length) parts.push('attribute_modifiers=[' + attrs.map((a, i) => '{type:"' + mcid(a.attribute) + '",id:"cooby:mod' + i + '",amount:' + num(a.amount) + ',operation:"add_value",slot:"' + a.slot + '"}').join(',') + ']');
      if (v.unbreakable) parts.push('unbreakable={}');
      if (v.glint) parts.push('enchantment_glint_override=true');
      return '/give ' + v.selector + ' ' + mcid(v.material, 'stone') + (parts.length ? '[' + parts.join(',') + ']' : '') + ' ' + Math.max(1, Math.round(num(v.count) || 1));
    },
    preview(v) {
      return [v.name, ...enchantLines(v.enchants), ...lines(v.lore).map(l => '&7' + l), '',
        ...v.attributes.filter(a => a.attribute && a.amount !== '').map(a => '&9+' + a.amount + ' ' + titleCase(a.attribute)), ...(v.unbreakable ? ['&9Unbreakable'] : []), idLine(v.material)];
    },
    presets: {
      'God Sword': { selector: '@p', material: 'NETHERITE_SWORD', name: '<gradient:#ff5555:#ffaa00><bold>God Sword</gradient>', lore: '&7Forged by an operator.', unbreakable: true,
        enchants: [{ enchant: 'sharpness', level: 255 }, { enchant: 'fire_aspect', level: 10 }, { enchant: 'looting', level: 10 }], attributes: [{ attribute: 'attack_damage', amount: 100, slot: 'mainhand' }, { attribute: 'attack_speed', amount: 10, slot: 'mainhand' }] },
      'God Pickaxe': { selector: '@p', material: 'NETHERITE_PICKAXE', name: '&b&lGod Pickaxe', lore: '&7Mines anything fast.', unbreakable: true,
        enchants: [{ enchant: 'efficiency', level: 255 }, { enchant: 'fortune', level: 100 }, { enchant: 'mending', level: 1 }], attributes: [{ attribute: 'block_interaction_range', amount: 6, slot: 'mainhand' }] },
      'God Chestplate': { selector: '@p', material: 'NETHERITE_CHESTPLATE', name: '&a&lGod Chestplate', lore: '&7Very hard to kill.', unbreakable: true,
        enchants: [{ enchant: 'protection', level: 100 }, { enchant: 'thorns', level: 20 }], attributes: [{ attribute: 'max_health', amount: 40, slot: 'chest' }, { attribute: 'armor', amount: 30, slot: 'chest' }] },
      'Knockback Stick': { selector: '@p', material: 'STICK', name: '&d&lKnockback Stick', lore: '&7Bye.', unbreakable: false, glint: true, enchants: [{ enchant: 'knockback', level: 255 }], attributes: [] }
    }
  },
  summon: {
    title: 'Summon mob (command)', command: true, file: () => 'Command block: /summon',
    fields: [
      ['type', 'Mob type', 'text', 'ZOMBIE', { list: 'dl-entity' }], ['name', 'Display name', 'text', '&c&lBoss Zombie'],
      ['health', 'Health (max 1024)', 'number', 500], ['damage', 'Damage', 'number', 20], ['armor', 'Armor', 'number', 20], ['move', 'Movement speed', 'number', 0.25], ['scale', 'Size (scale)', 'number', 1.5],
      ['equip', 'Equipment (item SLOT, one per line)', 'textarea', 'NETHERITE_SWORD HAND\nNETHERITE_HELMET HEAD', { wide: true }],
      ['persist', 'Never despawn', 'checkbox', true], ['glow', 'Glowing', 'checkbox', false]
    ],
    rows: { effects: effectRows },
    yaml(v) {
      const nbt = [];
      if (v.name.trim()) nbt.push('CustomName:' + toComponent(v.name), 'CustomNameVisible:1b');
      const slots = { HAND: 'mainhand', OFFHAND: 'offhand', HEAD: 'head', CHEST: 'chest', LEGS: 'legs', FEET: 'feet' };
      const equip = lines(v.equip).map(l => l.split(/\s+/)).map(([item, slot = 'HAND']) => slots[slot.toUpperCase()] && slots[slot.toUpperCase()] + ':{id:"minecraft:' + mcid(item, 'stone') + '",count:1}').filter(Boolean);
      if (equip.length) nbt.push('equipment:{' + equip.join(',') + '}');
      const attrs = [['max_health', Math.min(1024, num(v.health))], ['attack_damage', num(v.damage)], ['armor', Math.min(30, num(v.armor))], ['movement_speed', num(v.move)], ['scale', num(v.scale)]]
        .filter(a => a[1] > 0).map(([id, base]) => '{id:"' + id + '",base:' + base + '}');
      if (attrs.length) nbt.push('attributes:[' + attrs.join(',') + ']');
      if (num(v.health) > 0) nbt.push('Health:' + Math.min(1024, num(v.health)) + 'f');
      const fx = v.effects.filter(e => e.effect);
      if (fx.length) nbt.push('active_effects:[' + fx.map(e => '{id:"minecraft:' + mcid(e.effect) + '",amplifier:' + (Math.max(1, Math.min(128, num(e.level) || 1)) - 1) + 'b,duration:' + (e.seconds === '' ? -1 : Math.round(num(e.seconds) * 20)) + '}').join(',') + ']');
      if (v.persist) nbt.push('PersistenceRequired:1b');
      if (v.glow) nbt.push('Glowing:1b');
      return '/summon ' + mcid(v.type, 'zombie') + ' ~ ~1 ~ {' + nbt.join(',') + '}';
    },
    preview(v) { return [v.name, '', '&cHealth: ' + num(v.health), '&6Damage: ' + num(v.damage), '&9Armor: ' + num(v.armor), ...v.effects.filter(e => e.effect).map(e => '&d' + e.effect + ' ' + e.level)]; },
    presets: {
      'Boss Zombie': { type: 'ZOMBIE', name: '&c&lBoss Zombie', health: 500, damage: 20, armor: 20, scale: 1.5, equip: 'NETHERITE_SWORD HAND\nNETHERITE_HELMET HEAD', persist: true, glow: false, effects: [] },
      'Skeleton King': { type: 'WITHER_SKELETON', name: '<gradient:#b46bff:#5ff0e4><bold>Skeleton King</gradient>', health: 800, damage: 25, armor: 20, scale: 2, equip: 'DIAMOND_AXE HAND\nGOLDEN_HELMET HEAD\nDIAMOND_CHESTPLATE CHEST', persist: true, glow: true, effects: [{ effect: 'fire_resistance', level: 1, seconds: '' }] }
    }
  },
  effect: {
    title: 'Effects (command)', command: true, file: () => 'Command block: /effect',
    fields: [['selector', 'Target', 'select', '@p', { options: SELECTORS }], ['hide', 'Hide particles', 'checkbox', true]],
    rows: { effects: effectRows },
    yaml(v) {
      const out = v.effects.filter(e => e.effect).map(e => '/effect give ' + v.selector + ' minecraft:' + mcid(e.effect) + ' ' + (e.seconds === '' ? 'infinite' : Math.max(1, Math.round(num(e.seconds)))) + ' ' + (Math.max(1, Math.min(256, num(e.level) || 1)) - 1) + ' ' + v.hide);
      return out.join('\n') || '# add an effect';
    },
    preview(v) { return ['&e&lEffects for ' + v.selector, '', ...v.effects.filter(e => e.effect).map(e => '&b' + e.effect + ' ' + e.level + ' &7' + (e.seconds === '' ? 'infinite' : e.seconds + 's'))]; },
    presets: {
      'God Mode': { selector: '@p', hide: true, effects: [{ effect: 'resistance', level: 5, seconds: '' }, { effect: 'regeneration', level: 10, seconds: '' }, { effect: 'strength', level: 10, seconds: '' }, { effect: 'saturation', level: 1, seconds: '' }, { effect: 'fire_resistance', level: 1, seconds: '' }] },
      'Speed Run': { selector: '@p', hide: true, effects: [{ effect: 'speed', level: 4, seconds: 60 }, { effect: 'jump_boost', level: 2, seconds: 60 }] }
    }
  }
});

// ---- tombol warna ----
function colorBar(key, form) {
  const nexo = key === 'nexo';
  let target = form.elements.namedItem('name');
  form.addEventListener('focusin', e => { if (e.target.name === 'name' || e.target.name === 'lore') target = e.target; });
  const picker = v => el('input', { type: 'color', value: v });
  const one = picker('#5fd38a'), from = picker('#ff5555'), to = picker('#ffaa00');
  const COLOR_CODES = /<\/?gradient[^>]*>|<\/?#[0-9a-f]{6}>|&#[0-9a-f]{6}|&[0-9a-f]/gi;
  const whole = (line, open, close) => {
    if (!line.trim()) return line;
    // tebal/miring ditaruh setelah kode warna, karena kode warna me-reset format
    if (/^(&[lo]|<bold>|<italic>)$/.test(open)) {
      if (line.includes(open)) return line;
      const lead = line.match(/^(<gradient[^>]*>|<#[0-9a-f]{6}>|&#[0-9a-f]{6}|&[0-9a-f])*/i)[0];
      return lead + open + line.slice(lead.length);
    }
    return open + line.replace(COLOR_CODES, '') + (close || '');
  };
  const wrap = (open, close) => {
    const a = target.selectionStart ?? 0, b = target.selectionEnd ?? a, v = target.value;
    target.value = a === b ? v.split('\n').map(line => whole(line, open, close)).join('\n')
      : v.slice(0, a) + open + v.slice(a, b) + (close || '') + v.slice(b);
    render();
  };
  const button = (text, run) => { const x = el('button', { type: 'button', textContent: text }); x.addEventListener('click', run); return x; };
  const bar = el('div', { className: 'colorbar wide' },
    one, button('Color', () => wrap(nexo ? '<' + one.value + '>' : '&#' + one.value.slice(1))),
    from, to, button('Gradient', () => wrap('<gradient:' + from.value + ':' + to.value + '>', '</gradient>')),
    button('B', () => wrap(nexo ? '<bold>' : '&l')), button('I', () => wrap(nexo ? '<italic>' : '&o')),
    el('small', { textContent: '&#RRGGBB  <#RRGGBB>  rgb(r,g,b)' }));
  form.querySelector('.fields').prepend(bar);
}

const EQUIP_SLOTS = [
  ['HAND', 'Main hand', 'dl-material'], ['OFFHAND', 'Off hand', 'dl-material'], ['HEAD', 'Head', 'dl-eq-head'],
  ['CHEST', 'Chest', 'dl-eq-chest'], ['LEGS', 'Legs', 'dl-eq-legs'], ['FEET', 'Feet', 'dl-eq-feet']
];
const ARMOR_SETS = ['NETHERITE', 'DIAMOND', 'IRON', 'GOLDEN', 'CHAINMAIL', 'LEATHER'];
const PIECES = { HEAD: 'HELMET', CHEST: 'CHESTPLATE', LEGS: 'LEGGINGS', FEET: 'BOOTS' };
for (const [slot, piece] of Object.entries(PIECES)) datalist('dl-eq-' + slot.toLowerCase(), ARMOR_SETS.map(set => set + '_' + piece));

function equipmentEditor(form) {
  const area = form.elements.namedItem('equip');
  area.closest('label').hidden = true;
  const inputs = {};
  const grid = el('div', { className: 'eq-grid' }, ...EQUIP_SLOTS.map(([slot, label, list]) => {
    inputs[slot] = control([slot, label, 'text', '', { list, placeholder: 'empty' }]);
    inputs[slot].removeAttribute('name');
    return el('label', {}, el('span', { textContent: label }), inputs[slot]);
  }));
  const write = () => { area.value = EQUIP_SLOTS.filter(([s]) => inputs[s].value.trim()).map(([s]) => inputs[s].value.trim() + ' ' + s).join('\n'); };
  const set = material => {
    for (const [slot, piece] of Object.entries(PIECES)) inputs[slot].value = material ? material + '_' + piece : '';
    if (!material) inputs.HAND.value = inputs.OFFHAND.value = '';
    write();
    render();
  };
  const sets = el('div', { className: 'eq-sets' }, ...[...ARMOR_SETS, ''].map(material => {
    const b = el('button', { type: 'button', textContent: material ? titleCase(material) + ' set' : 'Clear' });
    b.addEventListener('click', () => set(material));
    return b;
  }));
  const box = el('div', { className: 'group wide equipment' }, el('h4', { textContent: 'Equipment' }), sets, grid,
    el('small', { textContent: 'Armor shows on humanoid mobs. Custom item names are allowed.' }));
  box.addEventListener('input', write);
  area.closest('label').after(box);
  form.syncEquip = () => {
    for (const input of Object.values(inputs)) input.value = '';
    for (const line of lines(area.value)) { const [item, slot = 'HAND'] = line.split(/\s+/); if (inputs[slot.toUpperCase()]) inputs[slot.toUpperCase()].value = item; }
  };
  form.syncEquip();
}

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
  if (form.elements.namedItem('name')) colorBar(key, form);
  if (form.elements.namedItem('equip')) equipmentEditor(form);
}

function fill(key, preset) {
  const tool = TOOLS[key];
  for (const [name, , type, value] of tool.fields) {
    const input = forms[key].elements.namedItem(name);
    const next = preset[name] !== undefined ? preset[name] : (name === 'model' || name === 'stack' ? '' : value);
    if (type === 'checkbox') input.checked = !!next; else input.value = next;
  }
  for (const [name, group] of Object.entries(groups[key])) group.set(preset[name] || []);
  if (forms[key].syncEquip) forms[key].syncEquip();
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

const stage = el('div', { className: 'stage' });
preview.before(stage);
const BAR = { RED: '#e5484d', PURPLE: '#a855f7', BLUE: '#3b82f6', GREEN: '#22c55e', YELLOW: '#eab308', PINK: '#ec4899', WHITE: '#e5e7eb' };

function itemIcon(material) {
  const id = material.trim().toLowerCase().replace(/^minecraft:/, '');
  const url = ASSETS + 'item/' + (id === 'crossbow' ? 'crossbow_standby' : id) + '.png';
  const img = el('img', { className: 'icon', src: url, alt: id });
  img.onerror = () => { const c = el('canvas', { className: 'icon' }); drawItem(painter(c, 16, 16), material); img.replaceWith(c); };
  return { img, url };
}

function itemSlot(v) {
  const { img, url } = itemIcon(v.material);
  const slot = el('div', { className: 'slot' }, img);
  if ((v.enchants && v.enchants.some(e => e.enchant)) || v.glint) {
    const glint = el('i', { className: 'glint' });
    glint.style.webkitMaskImage = glint.style.maskImage = 'url("' + url + '")';
    slot.append(glint);
  }
  if (num(v.count) > 1) slot.append(el('b', { textContent: Math.round(num(v.count)) }));
  return el('div', { className: 'frame' }, slot);
}

const tooltip = el('canvas', { className: 'tooltip' });
let drawn = '';
function showStage(v) {
  stage.hidden = tab === 'skill' || tab === 'effect';
  if (stage.hidden) return;
  if (tab !== 'mob' && tab !== 'summon') {
    stage.className = 'stage item';
    stage.replaceChildren(itemSlot(v));
    drawn = '';
    return;
  }
  // "ITEM SLOT" per baris
  const equip = {};
  for (const line of lines(v.equip)) { const [item, slot = 'HAND'] = line.split(/\s+/); equip[slot.toUpperCase()] = item.toUpperCase().replace('MINECRAFT:', ''); }
  const parts = [];
  if (v.bar || tab === 'summon') {
    const fill = el('i');
    fill.style.background = BAR[v.color] || BAR.PURPLE;
    parts.push(el('div', { className: 'bossbar' }, mcLine(v.name), el('div', {}, fill)));
  }
  const key = JSON.stringify([v.type, equip]);
  let canvas = stage.querySelector('canvas.mobfig');
  if (!canvas || key !== drawn) {
    drawn = key;
    canvas = el('canvas', { className: 'mobfig', width: 380, height: 320, title: 'Drag to rotate' });
    const target = canvas;
    showMob3D(target, v.type, equip).then(ok => { if (!ok) { drawMob(target, v.type, equip); target.classList.add('flat'); } });
  }
  parts.push(el('div', { className: 'nametag' }, mcLine(v.name)), canvas,
    el('div', { className: 'mobstats' }, ...[['#ff6b6b', '❤ ' + num(v.health)], ['#ffb454', '⚔ ' + num(v.damage)], ['#8ab4ff', '⛨ ' + num(v.armor)]].map(([c, text]) => {
      const s = el('span', { textContent: text }); s.style.color = c; return s;
    })));
  stage.className = 'stage mob';
  stage.replaceChildren(...parts);
}

function render() {
  if (!TOOLS[tab]) return;
  const tool = TOOLS[tab], v = values(tab);
  out.textContent = tool.yaml(v);
  const tip = tool.preview(v);
  preview.replaceChildren(...tip.map(mcLine));
  if (!tooltip.isConnected) preview.before(tooltip);
  drawTooltip(tooltip, preview, tip);
  showStage(v);
  const commands = out.textContent.split('\n'), longest = Math.max(...commands.map(c => c.length));
  const note = !tool.command ? '' : commands.length > 1 ? ' (' + commands.length + ' commands: one per command block)' : longest > 256 ? ' (' + longest + ' chars: use a command block)' : '';
  document.getElementById('filename').textContent = tool.file(v) + note;
  out.classList.toggle('wrap', !!tool.command);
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
  const link = el('a', { href: URL.createObjectURL(new Blob([(TOOLS[tab].command ? out.textContent.replace(/^\//gm, '') : out.textContent) + '\n'], { type: 'text/plain' })), download: TOOLS[tab].command ? tab + '.mcfunction' : TOOLS[tab].file(values(tab)).split('/').pop() });
  link.click();
  URL.revokeObjectURL(link.href);
});

for (const key of Object.keys(TOOLS)) fill(key, Object.values(TOOLS[key].presets)[0]);
select();
