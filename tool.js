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
let tab = 'item';

function render() {
  out.textContent = tab === 'item' ? itemYaml(forms.item) : skillYaml(forms.skill);
}

document.querySelectorAll('[data-tab]').forEach(btn => btn.addEventListener('click', () => {
  tab = btn.dataset.tab;
  for (const [name, form] of Object.entries(forms)) form.hidden = name !== tab;
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('primary', b === btn));
  render();
}));
Object.values(forms).forEach(form => {
  form.addEventListener('input', render);
  form.addEventListener('submit', e => e.preventDefault());
});
document.getElementById('copyyaml').addEventListener('click', e => copyText(out.textContent, e.currentTarget));
render();
