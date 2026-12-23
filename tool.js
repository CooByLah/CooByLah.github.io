// Generator config: MMOItems, MythicMobs (skill & mob), Nexo
const q = v => "'" + String(v).replace(/[\r\n]+/g, ' ').replace(/'/g, "''") + "'";
const ident = (v, fallback) => String(v).trim().replace(/[^A-Za-z0-9_]/g, '_') || fallback;
const num = v => { const n = parseFloat(v); return Number.isFinite(n) ? Math.max(0, n) : 0; };
const lines = v => String(v).split('\n').map(l => l.trim()).filter(Boolean);
const PARTICLES = ['flame', 'soul_fire_flame', 'end_rod', 'crit', 'snowflake', 'witch', 'cloud'];
const SOUNDS = ['entity.blaze.shoot', 'entity.generic.explode', 'entity.player.attack.sweep', 'block.glass.break', 'entity.evoker.cast_spell'];
const PARENTS = ['item/handheld', 'item/generated'];

// ---- definisi tiap generator: [name, label, type, default, opsi/lebar] ----
const TOOLS = {
  item: {
    title: 'MMOItems item', file: 'MMOItems/item/sword.yml',
    fields: [
      ['id', 'Item ID', 'text', 'FLAME_BLADE'], ['material', 'Material', 'text', 'NETHERITE_SWORD'],
      ['name', 'Display name', 'text', '&c&lFlame Blade', 'wide'],
      ['damage', 'Attack damage', 'number', 12], ['speed', 'Attack speed', 'number', 1.6],
      ['crit', 'Crit chance (%)', 'number', 10], ['critpower', 'Critical power (%)', 'number', 25],
      ['armor', 'Armor', 'number', 0], ['toughness', 'Armor toughness', 'number', 0],
      ['health', 'Max health', 'number', 0], ['move', 'Movement speed', 'number', 0],
      ['lifesteal', 'Lifesteal (%)', 'number', 0], ['level', 'Required level', 'number', 0],
      ['tier', 'Tier', 'text', ''], ['cmd', 'Custom model data', 'number', 1001],
      ['lore', 'Lore (one line each)', 'textarea', '&7Forged in fire.\n&6Legendary', 'wide'],
      ['enchants', 'Enchants (name level, one per line)', 'textarea', 'sharpness 3', 'wide'],
      ['ability', 'Ability', 'select', 'FIREBOLT', ['none', 'FIREBOLT', 'FROZEN_AURA', 'ITEM_THROW', 'LIFE_ENDER', 'SHOCKWAVE']],
      ['mode', 'Ability trigger', 'select', 'RIGHT_CLICK', ['RIGHT_CLICK', 'LEFT_CLICK', 'SHIFT_RIGHT_CLICK', 'ATTACK']],
      ['cooldown', 'Ability cooldown', 'number', 8], ['unbreakable', 'Unbreakable', 'checkbox', true]
    ],
    yaml(v) {
      const out = [ident(v.id, 'MY_ITEM').toUpperCase() + ':', '  base:', '    material: ' + ident(v.material, 'STONE').toUpperCase(), '    name: ' + q(v.name)];
      [['attack-damage', v.damage], ['attack-speed', v.speed], ['critical-strike-chance', v.crit], ['critical-strike-power', v.critpower],
       ['armor', v.armor], ['armor-toughness', v.toughness], ['max-health', v.health], ['movement-speed', v.move],
       ['lifesteal', v.lifesteal], ['required-level', v.level], ['custom-model-data', v.cmd]]
        .forEach(([k, n]) => { if (num(n)) out.push('    ' + k + ': ' + num(n)); });
      if (v.tier.trim()) out.push('    tier: ' + ident(v.tier, 'RARE').toUpperCase());
      if (v.unbreakable) out.push('    unbreakable: true');
      if (lines(v.lore).length) out.push('    lore:', ...lines(v.lore).map(l => '    - ' + q(l)));
      const ench = lines(v.enchants).map(l => l.split(/[\s:]+/)).filter(p => /^[a-z_]+$/i.test(p[0]));
      if (ench.length) out.push('    enchants:', ...ench.map(p => '      ' + p[0].toLowerCase() + ': ' + (num(p[1]) || 1)));
      if (v.ability !== 'none') out.push('    ability:', '      ability1:', '        type: ' + v.ability, '        mode: ' + v.mode, '        cooldown: ' + num(v.cooldown));
      return out.join('\n');
    },
    preview(v) {
      const stats = [['Attack Damage', v.damage, ''], ['Attack Speed', v.speed, ''], ['Crit Chance', v.crit, '%'], ['Crit Power', v.critpower, '%'],
        ['Armor', v.armor, ''], ['Armor Toughness', v.toughness, ''], ['Max Health', v.health, ''], ['Movement Speed', v.move, ''], ['Lifesteal', v.lifesteal, '%']]
        .filter(x => num(x[1])).map(x => '&a' + x[0] + ': ' + num(x[1]) + x[2]);
      return [v.name, '', ...v.lore.split('\n').map(l => '&7' + l), '', ...stats,
        ...lines(v.enchants).map(l => '&9' + l), ...(v.ability !== 'none' ? ['', '&6Ability: ' + v.ability + ' &e(' + v.mode.replace(/_/g, ' ') + ')', '&8Cooldown: ' + num(v.cooldown) + 's'] : []),
        ...(num(v.level) ? ['&cRequires Level ' + num(v.level)] : []), ...(v.unbreakable ? ['&9Unbreakable'] : [])];
    },
    presets: {
      'Flame Blade': { id: 'FLAME_BLADE', material: 'NETHERITE_SWORD', name: '&c&lFlame Blade', damage: 12, speed: 1.6, crit: 10, armor: 0, toughness: 0, health: 0, ability: 'FIREBOLT', lore: '&7Forged in fire.\n&6Legendary' },
      'Frost Axe': { id: 'FROST_AXE', material: 'NETHERITE_AXE', name: '&b&lFrost Axe', damage: 16, speed: 0.9, crit: 6, armor: 0, toughness: 0, health: 0, ability: 'FROZEN_AURA', lore: '&7Cold to the touch.\n&dEpic' },
      'Guardian Plate': { id: 'GUARDIAN_PLATE', material: 'NETHERITE_CHESTPLATE', name: '&a&lGuardian Plate', damage: 0, speed: 0, crit: 0, critpower: 0, armor: 10, toughness: 4, health: 8, ability: 'none', enchants: 'protection 4', lore: '&7Stands its ground.\n&9Rare' }
    }
  },
  skill: {
    title: 'MythicMobs skill', file: 'MythicMobs/skills/skills.yml',
    fields: [
      ['id', 'Skill name', 'text', 'FlameBurst', 'wide'], ['cooldown', 'Cooldown (seconds)', 'number', 5], ['damage', 'Damage', 'number', 8],
      ['radius', 'Radius (blocks)', 'number', 4], ['shape', 'Particle shape', 'select', 'burst', ['burst', 'ring']],
      ['particle', 'Particle', 'select', 'flame', PARTICLES], ['sound', 'Sound', 'select', SOUNDS[0], SOUNDS],
      ['potion', 'Potion effect', 'select', 'none', ['none', 'SLOWNESS', 'WEAKNESS', 'POISON', 'WITHER', 'BLINDNESS']],
      ['duration', 'Effect duration (seconds)', 'number', 3], ['burn', 'Burn (seconds)', 'number', 3], ['heal', 'Heal caster', 'number', 0],
      ['message', 'Message to nearby players', 'text', '', 'wide'], ['knock', 'Knock up', 'checkbox', false], ['lightning', 'Lightning', 'checkbox', false]
    ],
    yaml(v) {
      const r = num(v.radius) || 1, at = ' @EntitiesInRadius{r=' + r + '}';
      const out = [ident(v.id, 'MySkill') + ':', '  Cooldown: ' + num(v.cooldown), '  Skills:', '  - sound{s=' + v.sound + ';v=1;p=1} @self',
        v.shape === 'ring' ? '  - effect:particlering{particle=' + v.particle + ';radius=' + r + ';points=40} @self'
          : '  - effect:particles{p=' + v.particle + ';amount=80;hS=' + r / 2 + ';vS=0.5;speed=0.05} @self'];
      if (v.lightning) out.push('  - effect:lightning' + at);
      if (num(v.damage)) out.push('  - damage{a=' + num(v.damage) + '}' + at);
      if (v.potion !== 'none') out.push('  - potion{type=' + v.potion + ';duration=' + num(v.duration) * 20 + ';level=1}' + at);
      if (num(v.burn)) out.push('  - ignite{ticks=' + num(v.burn) * 20 + '}' + at);
      if (v.knock) out.push('  - throw{velocity=4;velocityY=6}' + at);
      if (num(v.heal)) out.push('  - heal{amount=' + num(v.heal) + '} @self');
      const msg = v.message.replace(/["{};\[\]]/g, '').trim();
      if (msg) out.push('  - ' + q('message{m="' + msg + '"} @PlayersInRadius{r=16}'));
      return out.join('\n');
    },
    preview(v) {
      return ['&e&l' + ident(v.id, 'MySkill'), '', '&7Plays &f' + v.sound, '&7' + (v.shape === 'ring' ? 'Draws a ring of &f' : 'Bursts &f') + v.particle,
        '&7Deals &c' + num(v.damage) + ' damage &7within &f' + num(v.radius) + ' blocks',
        ...(v.potion !== 'none' ? ['&7Applies &d' + v.potion + ' &7for &f' + num(v.duration) + 's'] : []),
        ...(num(v.burn) ? ['&7Burns for &6' + num(v.burn) + 's'] : []), ...(v.knock ? ['&7Knocks targets up'] : []),
        ...(v.lightning ? ['&7Strikes lightning'] : []), ...(num(v.heal) ? ['&7Heals caster &a' + num(v.heal)] : []), '&7Cooldown &b' + num(v.cooldown) + 's'];
    },
    presets: {
      'Flame Burst': { id: 'FlameBurst', cooldown: 5, damage: 8, radius: 4, shape: 'burst', particle: 'flame', sound: SOUNDS[0], potion: 'none', burn: 3, heal: 0, knock: false, lightning: false },
      'Frost Nova': { id: 'FrostNova', cooldown: 8, damage: 6, radius: 5, shape: 'ring', particle: 'snowflake', sound: 'block.glass.break', potion: 'SLOWNESS', burn: 0, heal: 0, knock: false, lightning: false },
      'Storm Call': { id: 'StormCall', cooldown: 15, damage: 14, radius: 6, shape: 'ring', particle: 'end_rod', sound: 'entity.evoker.cast_spell', potion: 'none', burn: 0, heal: 0, knock: true, lightning: true }
    }
  },
  mob: {
    title: 'MythicMobs mob', file: 'MythicMobs/mobs/mobs.yml',
    fields: [
      ['id', 'Mob name', 'text', 'FlameGuard'], ['type', 'Mob type', 'select', 'WITHER_SKELETON', ['ZOMBIE', 'SKELETON', 'WITHER_SKELETON', 'HUSK', 'BLAZE', 'RAVAGER', 'IRON_GOLEM']],
      ['name', 'Display name', 'text', '&c&lFlame Guard', 'wide'], ['health', 'Health', 'number', 500], ['damage', 'Damage', 'number', 12],
      ['armor', 'Armor', 'number', 8], ['move', 'Movement speed', 'number', 0.28], ['skill', 'Skill to use', 'text', 'FlameBurst'], ['every', 'Every (seconds)', 'number', 5],
      ['color', 'Boss bar color', 'select', 'RED', ['RED', 'PURPLE', 'BLUE', 'GREEN', 'YELLOW', 'PINK', 'WHITE']], ['bar', 'Boss bar', 'checkbox', true]
    ],
    yaml(v) {
      const out = [ident(v.id, 'MyMob') + ':', '  Type: ' + v.type, '  Display: ' + q(v.name), '  Health: ' + (num(v.health) || 20),
        '  Damage: ' + num(v.damage), '  Armor: ' + num(v.armor), '  Options:', '    MovementSpeed: ' + num(v.move), '    PreventOtherDrops: true'];
      if (v.bar) out.push('  BossBar:', '    Enabled: true', '    Title: ' + q(v.name), '    Range: 30', '    Color: ' + v.color, '    Style: SEGMENTED_10');
      if (v.skill.trim()) out.push('  Skills:', '  - skill{s=' + ident(v.skill, 'MySkill') + '} @self ~onTimer:' + Math.max(1, Math.round(num(v.every) * 20)));
      return out.join('\n');
    },
    preview(v) {
      return [v.name, '', '&7Type: &f' + v.type, '&cHealth: ' + num(v.health), '&6Damage: ' + num(v.damage), '&9Armor: ' + num(v.armor),
        ...(v.skill.trim() ? ['&7Uses &e' + ident(v.skill, 'MySkill') + ' &7every &f' + num(v.every) + 's'] : []), ...(v.bar ? ['&7Boss bar: &d' + v.color] : [])];
    },
    presets: {
      'Flame Guard': { id: 'FlameGuard', type: 'WITHER_SKELETON', name: '&c&lFlame Guard', health: 500, damage: 12, armor: 8, skill: 'FlameBurst', color: 'RED' },
      'Frost Golem': { id: 'FrostGolem', type: 'IRON_GOLEM', name: '&b&lFrost Golem', health: 1500, damage: 18, armor: 14, skill: 'FrostNova', color: 'BLUE' }
    }
  },
  nexo: {
    title: 'Nexo item', file: 'Nexo/items/items.yml',
    fields: [
      ['id', 'Item ID', 'text', 'flame_blade'], ['material', 'Material', 'text', 'NETHERITE_SWORD'],
      ['name', 'Display name', 'text', '<red>Flame Blade', 'wide'], ['texture', 'Texture path', 'text', 'mypack:item/flame_blade', 'wide'],
      ['parent', 'Parent model', 'select', PARENTS[0], PARENTS], ['cmd', 'Custom model data', 'number', 1001]
    ],
    yaml(v) {
      const out = [ident(v.id, 'my_item').toLowerCase() + ':', '  itemname: ' + q(v.name), '  material: ' + ident(v.material, 'PAPER').toUpperCase(),
        '  Pack:', '    generate_model: true', '    parent_model: ' + v.parent, '    texture: ' + v.texture.trim().toLowerCase().replace(/[^a-z0-9_.:\/-]/g, '_')];
      if (num(v.cmd)) out.push('    custom_model_data: ' + Math.round(num(v.cmd)));
      return out.join('\n');
    },
    preview(v) {
      return [v.name.replace(/<[^>]*>/g, ''), '', '&7Material: &f' + v.material, '&7Texture: &f' + v.texture, '&7Custom model data: &f' + num(v.cmd)];
    },
    presets: {
      'Sword': { id: 'flame_blade', material: 'NETHERITE_SWORD', name: '<red>Flame Blade', texture: 'mypack:item/flame_blade', parent: 'item/handheld' },
      'Cosmetic': { id: 'star_charm', material: 'PAPER', name: '<yellow>Star Charm', texture: 'mypack:item/star_charm', parent: 'item/generated' }
    }
  }
};

// ---- bangun tampilan ----
const out = document.getElementById('yaml');
const preview = document.getElementById('preview');
const tabs = document.querySelector('.tabs');
const holder = document.querySelector('.forms');
const presetBox = document.querySelector('.presets');
const forms = {};
let tab = TOOLS[location.hash.slice(1)] ? location.hash.slice(1) : 'item';

const el = (tag, props) => Object.assign(document.createElement(tag), props);

for (const [key, tool] of Object.entries(TOOLS)) {
  const button = el('button', { type: 'button', className: 'btn', textContent: tool.title });
  button.dataset.tab = key;
  button.addEventListener('click', () => { tab = key; history.replaceState(null, '', '#' + key); select(); });
  tabs.appendChild(button);

  const form = el('form', { className: 'card' });
  const grid = el('div', { className: 'fields' });
  for (const [name, label, type, value, extra] of tool.fields) {
    const wrap = el('label', { className: (type === 'checkbox' ? 'check' : '') + (extra === 'wide' ? ' wide' : '') });
    let input;
    if (type === 'select') {
      input = el('select', { name });
      extra.forEach(o => input.appendChild(el('option', { value: o, textContent: o })));
      input.value = value;
    } else if (type === 'textarea') input = el('textarea', { name, rows: 3, value });
    else if (type === 'checkbox') input = el('input', { name, type, checked: value });
    else {
      input = el('input', { name, type });
      if (type === 'number') { input.step = 'any'; input.min = 0; }
      input.value = value;
    }
    const text = el('span', { textContent: label });
    if (type === 'checkbox') wrap.append(input, text); else wrap.append(text, input);
    grid.appendChild(wrap);
  }
  form.appendChild(grid);
  form.addEventListener('input', render);
  form.addEventListener('submit', e => e.preventDefault());
  holder.appendChild(form);
  forms[key] = form;
}

function values(form, tool) {
  const v = {};
  for (const [name, , type] of tool.fields) v[name] = type === 'checkbox' ? form.elements[name].checked : form.elements[name].value;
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
    line.appendChild(span);
  });
  return line;
}

// MMOItems menyimpan item per tipe (sword.yml, armor.yml, axe.yml, ...)
function filename(v) {
  if (tab !== 'item') return TOOLS[tab].file;
  const m = v.material.toUpperCase();
  const type = /HELMET|CHESTPLATE|LEGGINGS|BOOTS/.test(m) ? 'armor' : /_AXE$/.test(m) ? 'axe' : m.includes('BOW') ? 'bow' : 'sword';
  return 'MMOItems/item/' + type + '.yml';
}

function render() {
  const tool = TOOLS[tab], v = values(forms[tab], tool);
  out.textContent = tool.yaml(v);
  preview.replaceChildren(...tool.preview(v).map(mcLine));
  document.getElementById('filename').textContent = filename(v);
}

function select() {
  for (const [key, form] of Object.entries(forms)) form.hidden = key !== tab;
  tabs.querySelectorAll('button').forEach(b => b.classList.toggle('primary', b.dataset.tab === tab));
  presetBox.querySelectorAll('button').forEach(b => b.remove());
  for (const [label, preset] of Object.entries(TOOLS[tab].presets)) {
    const b = el('button', { type: 'button', textContent: label });
    b.addEventListener('click', () => {
      for (const [name, value] of Object.entries(preset)) {
        const input = forms[tab].elements[name];
        if (input.type === 'checkbox') input.checked = value; else input.value = value;
      }
      render();
    });
    presetBox.appendChild(b);
  }
  render();
}

document.getElementById('copyyaml').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
document.getElementById('download').addEventListener('click', () => {
  const link = el('a', { href: URL.createObjectURL(new Blob([out.textContent + '\n'], { type: 'text/yaml' })), download: filename(values(forms[tab], TOOLS[tab])).split('/').pop() });
  link.click();
  URL.revokeObjectURL(link.href);
});
select();
