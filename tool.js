// Generator YAML MMOItems dan MythicMobs
const quote = v => "'" + String(v).replace(/[\r\n]+/g, ' ').replace(/'/g, "''") + "'";
const ident = (v, fallback) => String(v).replace(/[^A-Za-z0-9_]/g, '_') || fallback;
const num = (v, fallback) => Number.isFinite(parseFloat(v)) ? Math.max(0, parseFloat(v)) : fallback;

function itemYaml(f) {
  const lines = [
    ident(f.elements.id.value, 'MY_ITEM').toUpperCase() + ':',
    '  base:',
    '    material: ' + ident(f.material.value, 'STONE').toUpperCase(),
    '    name: ' + quote(f.elements.name.value),
    '    attack-damage: ' + num(f.damage.value, 1),
    '    attack-speed: ' + num(f.speed.value, 1.6),
    '    critical-strike-chance: ' + num(f.crit.value, 0),
    '    custom-model-data: ' + Math.round(num(f.cmd.value, 0)),
    '    unbreakable: ' + f.unbreakable.checked
  ];
  const lore = f.lore.value.split('\n').filter(l => l.trim());
  if (lore.length) lines.push('    lore:', ...lore.map(l => '    - ' + quote(l)));
  return lines.join('\n');
}

function skillYaml(f) {
  const radius = num(f.radius.value, 4);
  return [
    ident(f.elements.id.value, 'MySkill') + ':',
    '  Cooldown: ' + num(f.cooldown.value, 0),
    '  Skills:',
    '  - sound{s=' + f.sound.value + ';v=1;p=1} @self',
    '  - effect:particles{p=' + f.particle.value + ';amount=80;hS=' + radius / 2 + ';vS=0.5;speed=0.05} @self',
    '  - damage{a=' + num(f.damage.value, 1) + '} @EntitiesInRadius{r=' + radius + '}'
  ].join('\n');
}

const forms = { item: document.querySelector('form#item'), skill: document.querySelector('form#skill') };
const out = document.getElementById('yaml');
const preview = document.getElementById('preview');
const presetBox = document.querySelector('.presets');
let tab = 'item';

// warna &0-&f seperti di game
const COLORS = { 0:'#000', 1:'#00a', 2:'#0a0', 3:'#0aa', 4:'#a00', 5:'#a0a', 6:'#fa0', 7:'#aaa', 8:'#555', 9:'#55f', a:'#5f5', b:'#5ff', c:'#f55', d:'#f5f', e:'#ff5', f:'#fff' };

function mcLine(text, base) {
  const line = document.createElement('div');
  let color = base, bold = false, italic = false;
  text.split(/(&[0-9a-flor])/i).forEach(part => {
    const code = /^&([0-9a-flor])$/i.exec(part);
    if (code) {
      const c = code[1].toLowerCase();
      if (COLORS[c]) { color = COLORS[c]; bold = italic = false; }
      else if (c === 'l') bold = true;
      else if (c === 'o') italic = true;
      else { color = base; bold = italic = false; }
      return;
    }
    if (!part) return;
    const span = document.createElement('span');
    span.textContent = part;
    span.style.color = color;
    if (bold) span.style.fontWeight = '700';
    if (italic) span.style.fontStyle = 'italic';
    line.appendChild(span);
  });
  return line;
}

function itemPreview(f) {
  const gap = () => Object.assign(document.createElement('div'), { className: 'gap' });
  const rows = [mcLine(f.elements.name.value || ' ', '#fff'), gap()];
  f.lore.value.split('\n').forEach(l => rows.push(mcLine(l || ' ', '#aaa')));
  rows.push(gap(),
    mcLine('Attack Damage: ' + num(f.damage.value, 1), '#5f5'),
    mcLine('Attack Speed: ' + num(f.speed.value, 1.6), '#5f5'),
    mcLine('Crit Chance: ' + num(f.crit.value, 0) + '%', '#5f5'));
  if (f.unbreakable.checked) rows.push(mcLine('Unbreakable', '#55f'));
  preview.replaceChildren(...rows);
}

function skillPreview(f) {
  preview.replaceChildren(
    mcLine('&e&l' + ident(f.elements.id.value, 'MySkill'), '#fff'),
    Object.assign(document.createElement('div'), { className: 'gap' }),
    mcLine('&7Plays &f' + f.sound.value, '#aaa'),
    mcLine('&7Spawns &f' + f.particle.value + ' &7particles', '#aaa'),
    mcLine('&7Deals &c' + num(f.damage.value, 1) + ' damage &7within &f' + num(f.radius.value, 4) + ' blocks', '#aaa'),
    mcLine('&7Cooldown &b' + num(f.cooldown.value, 0) + 's', '#aaa'));
}

const PRESETS = {
  item: {
    'Flame Blade': { id:'FLAME_BLADE', material:'NETHERITE_SWORD', name:'&c&lFlame Blade', damage:12, speed:1.6, crit:10, cmd:1001, lore:'&7Forged in fire.\n&6Legendary' },
    'Frost Axe': { id:'FROST_AXE', material:'NETHERITE_AXE', name:'&b&lFrost Axe', damage:16, speed:0.9, crit:6, cmd:1002, lore:'&7Cold to the touch.\n&dEpic' },
    'Shadow Dagger': { id:'SHADOW_DAGGER', material:'IRON_SWORD', name:'&5&lShadow Dagger', damage:7, speed:2.4, crit:25, cmd:1003, lore:'&7Strikes unseen.\n&9Rare' }
  },
  skill: {
    'Flame Burst': { id:'FlameBurst', cooldown:5, damage:8, radius:4, particle:'flame', sound:'entity.blaze.shoot' },
    'Frost Nova': { id:'FrostNova', cooldown:8, damage:6, radius:5, particle:'snowflake', sound:'block.glass.break' },
    'Blade Spin': { id:'BladeSpin', cooldown:3, damage:5, radius:3, particle:'crit', sound:'entity.player.attack.sweep' }
  }
};

function showPresets() {
  presetBox.querySelectorAll('button').forEach(b => b.remove());
  for (const [label, values] of Object.entries(PRESETS[tab])) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', () => {
      for (const [name, v] of Object.entries(values)) forms[tab].elements[name].value = v;
      render();
    });
    presetBox.appendChild(b);
  }
}

function render() {
  if (tab === 'item') { out.textContent = itemYaml(forms.item); itemPreview(forms.item); }
  else { out.textContent = skillYaml(forms.skill); skillPreview(forms.skill); }
  document.getElementById('filename').textContent = tab === 'item' ? 'MMOItems/item/sword.yml' : 'MythicMobs/skills/skills.yml';
}

document.querySelectorAll('[data-tab]').forEach(btn => btn.addEventListener('click', () => {
  tab = btn.dataset.tab;
  for (const [name, form] of Object.entries(forms)) form.hidden = name !== tab;
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('primary', b === btn));
  showPresets();
  render();
}));
Object.values(forms).forEach(form => {
  form.addEventListener('input', render);
  form.addEventListener('submit', e => e.preventDefault());
});
document.getElementById('copyyaml').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
showPresets();
render();
