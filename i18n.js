// Bahasa EN <-> ID. Teks asli = Inggris; terjemahan dicocokkan per potongan teks.
const ID = {
  'Work':'Karya','Free tools':'Alat gratis','Start a project':'Mulai proyek',
  'Home':'Beranda','About':'Tentang','Services':'Layanan','Experience':'Pengalaman','Projects':'Proyek','Resource Packs':'Resource Pack','Tools':'Alat','Contact':'Kontak',
  'Available for freelance work · GMT+7':'Terbuka untuk kerja freelance · GMT+7',
  'Minecraft Plugin Developer':'Developer Plugin Minecraft',
  'I build custom gameplay systems for Paper servers in Java and set up resource pack content with Nexo, ItemsAdder and Oraxen.':'Saya membuat sistem gameplay custom untuk server Paper dengan Java dan memasang konten resource pack dengan Nexo, ItemsAdder, dan Oraxen.',
  'Detail-oriented':'Teliti','Friendly':'Ramah','Responsive':'Responsif',
  'View projects':'Lihat proyek','Contact me':'Hubungi saya',
  'years with Minecraft servers':'tahun di server Minecraft','coding Java since':'coding Java sejak','servers as developer':'server sebagai developer','peak players on one server':'pemain terbanyak di satu server',
  'I have 4 years of experience with Minecraft servers and started coding in Java in 2025. I like turning server ideas into systems that players use every day, with a focus on clear menus, Bedrock support and protection against item duplication.':'Saya punya 4 tahun pengalaman di server Minecraft dan mulai coding Java tahun 2025. Saya senang mengubah ide server menjadi sistem yang dipakai pemain setiap hari, dengan fokus pada menu yang jelas, dukungan Bedrock, dan pencegahan duplikasi item.',
  'Development':'Pengembangan','Resource packs':'Resource pack','Plugins I work with':'Plugin yang saya kerjakan','Custom fonts and sounds':'Font dan suara custom','Custom GUIs':'GUI custom',
  'Journey':'Perjalanan','Started with Minecraft servers':'Mulai di server Minecraft','Began working with Minecraft server setup and configuration.':'Mulai mengerjakan setup dan konfigurasi server Minecraft.',
  'Server developer':'Developer server','Joined Kampung Eles and KandangAlwi as a developer.':'Bergabung di Kampung Eles dan KandangAlwi sebagai developer.',
  'Started Java development':'Mulai coding Java','Moved from configuring plugins to writing my own.':'Dari mengonfigurasi plugin menjadi membuat plugin sendiri.',
  'Gameplay systems and resource packs':'Sistem gameplay dan resource pack','Built farming, NPC worker, ranching, banking and pet systems, and integrated resource pack content.':'Membuat sistem pertanian, pekerja NPC, peternakan, bank, dan pet, serta memasang konten resource pack.',
  'Now':'Kini','Available for freelance work':'Terbuka untuk freelance','Open to plugin development and server projects.':'Menerima pengembangan plugin dan proyek server.',
  'What I can do for your server':'Yang bisa saya kerjakan untuk servermu',
  'Custom plugins':'Plugin custom','Gameplay systems written for your server: GUIs, progression, economy and mini features.':'Sistem gameplay khusus servermu: GUI, progres, ekonomi, dan fitur kecil.',
  'Resource pack content':'Konten resource pack','Items, weapons, tools, armor and furniture set up with Nexo, ItemsAdder or Oraxen.':'Item, senjata, alat, armor, dan furniture dengan Nexo, ItemsAdder, atau Oraxen.',
  'Items and skills':'Item dan skill','MMOItems weapons and sets with MythicMobs and MythicLib skills.':'Senjata dan set MMOItems dengan skill MythicMobs dan MythicLib.',
  'Server configuration':'Konfigurasi server','Menus, shops, scoreboards, kits, rewards and permissions.':'Menu, shop, scoreboard, kit, reward, dan permission.',
  'Bug fixing':'Perbaikan bug','Reading logs, tracking down plugin conflicts, broken textures and duplication issues.':'Membaca log, melacak konflik plugin, texture rusak, dan masalah duplikasi.',
  'Bedrock friendliness':'Ramah Bedrock','Menus and interactions adjusted so Bedrock players can use them too.':'Menu dan interaksi disesuaikan agar pemain Bedrock juga bisa memakainya.',
  'How I work':'Cara kerja','Discuss':'Diskusi','You describe the feature and your server setup.':'Kamu jelaskan fitur dan kondisi servermu.',
  'Plan':'Rencana','We agree on scope, price and timeline.':'Kita sepakati cakupan, harga, dan jadwal.',
  'Build':'Pengerjaan','I develop it and show you progress.':'Saya kerjakan dan tunjukkan progresnya.',
  'Test and support':'Tes dan dukungan','We test together and I fix what comes up.':'Kita tes bersama dan saya perbaiki temuannya.',
  'Server experience':'Pengalaman server','2026 – present':'2026 – sekarang','2024 – present':'2024 – sekarang','Developer · In development':'Developer · Tahap pengembangan','Developer · Server now closed':'Developer · Server sudah tutup',
  'Preparing the server for launch':'Menyiapkan server untuk rilis','100–300 players on average, up to 800 at peak (2024)':'Rata-rata 100–300 pemain, puncaknya 800 (2024)','Around 500 players':'Sekitar 500 pemain',
  'Java plugin development':'Pengembangan plugin Java','MythicMobs mobs and skills':'Mob dan skill MythicMobs','MMOItems equipment':'Equipment MMOItems','Resource pack integration':'Integrasi resource pack',
  'Featured projects':'Proyek unggulan',
  'A custom farming system with seasons and crop quality.':'Sistem pertanian custom dengan musim dan kualitas panen.',
  'Custom crops with visual growth stages and 1–5 star quality':'Tanaman custom dengan tahap tumbuh dan kualitas bintang 1–5','38 fruit trees that grow gradually':'38 pohon buah yang tumbuh bertahap','Edible fruit with potion effects':'Buah bisa dimakan dengan efek potion','Separate visuals for Bedrock players':'Tampilan terpisah untuk pemain Bedrock',
  'Hireable NPCs that do real work in the world.':'NPC sewaan yang benar-benar bekerja di dunia.',
  'Mining, woodcutting, farming, fishing, ranching, guarding and beekeeping':'Menambang, menebang, bertani, memancing, beternak, menjaga, dan beternak lebah','Custom walking and target detection':'Sistem jalan dan deteksi target sendiri','Tree detection designed to leave player builds alone':'Deteksi pohon dirancang agar tidak merusak bangunan pemain','Anti-duplication checks':'Pengecekan anti-duplikasi',
  'Livestock, horses and wolves with progression.':'Ternak, kuda, dan serigala dengan sistem progres.',
  'Heart-based care system that affects product quality':'Sistem hati perawatan yang memengaruhi kualitas hasil','Level 1–10 horses and wolf companions':'Kuda dan serigala level 1–10','Recovery system so registered animals are not lost':'Sistem pemulihan agar ternak terdaftar tidak hilang','Bedrock-friendly interaction menu':'Menu interaksi ramah Bedrock',
  'A server bank built around a healthy economy.':'Bank server untuk ekonomi yang sehat.',
  'Tiered interest with limits per payout':'Bunga bertingkat dengan batas per pembayaran','Paid upgrades and transfer tax as money sinks':'Upgrade berbayar dan pajak transfer sebagai penguras uang','Tunable to control inflation':'Bisa diatur untuk mengendalikan inflasi',
  'A large pet collection system.':'Sistem koleksi pet yang besar.','170 pets across several rarities':'170 pet dalam beberapa rarity','1–5 star quality through fusion':'Kualitas bintang 1–5 lewat fusion','AuraSkills boosts and limited event pets':'Boost AuraSkills dan pet event terbatas',
  'I turn asset packs into working in-game content and keep them working after updates.':'Saya mengubah asset pack menjadi konten yang jalan di game dan menjaganya tetap jalan setelah update.',
  'Item sets with weapons, tools, armor and cosmetics':'Set item: senjata, alat, armor, dan kosmetik','Custom Model Data planning to avoid ID conflicts':'Perencanaan Custom Model Data agar ID tidak bentrok','External packs, custom sounds and language fixes':'External pack, suara custom, dan perbaikan bahasa',
  'Item and furniture configuration':'Konfigurasi item dan furniture','Packaging content for ItemsAdder users':'Pengemasan konten untuk pengguna ItemsAdder','Importing ItemsAdder content into Nexo servers':'Impor konten ItemsAdder ke server Nexo',
  'Item configuration and pack setup':'Konfigurasi item dan setup pack','Oraxen to Nexo conversion':'Konversi Oraxen ke Nexo',"Keeping existing Custom Model Data so players' items do not break":'Custom Model Data lama dipertahankan agar item pemain tidak rusak',
  'My work is configuration and integration. Models and textures remain the work of their original artists.':'Pekerjaan saya adalah konfigurasi dan integrasi. Model dan texture tetap karya pembuat aslinya.',
  'Looking for a developer for your server? Send me a message.':'Sedang mencari developer untuk servermu? Kirim pesan.',
  'Time zone':'Zona waktu','Copy':'Salin','Copied!':'Tersalin!',
  'Quick message templates':'Template pesan cepat','Pick one, then send it by email or copy it to Discord.':'Pilih satu, lalu kirim lewat email atau salin ke Discord.',
  'Custom plugin':'Plugin custom','Ask for a new gameplay feature.':'Minta fitur gameplay baru.','Resource pack setup':'Pasang resource pack','Ask for item or pack integration.':'Minta integrasi item atau pack.',
  'Join our team':'Gabung tim kami','Invite me to your developer team.':'Undang saya ke tim developer.','Copy message':'Salin pesan',
  // halaman tool
  'Config generator':'Generator config','Fill in the form, then copy the YAML into your server files. Always test on a test server first.':'Isi form, lalu salin YAML ke file servermu. Tes dulu di server percobaan.',
  'MMOItems item':'Item MMOItems','MythicMobs skill':'Skill MythicMobs','Item ID':'ID item','Material':'Material','Display name':'Nama tampilan','Attack damage':'Attack damage','Attack speed':'Attack speed','Crit chance (%)':'Peluang crit (%)','Custom model data':'Custom model data','Lore (one line each)':'Lore (satu baris per baris)','Unbreakable':'Tidak bisa rusak',
  'Skill name':'Nama skill','Cooldown (seconds)':'Cooldown (detik)','Damage':'Damage','Radius (blocks)':'Radius (blok)','Particle':'Partikel','Sound':'Suara','Copy YAML':'Salin YAML','Presets:':'Contoh siap pakai:',
  "View on BuiltByBit →":"Lihat di BuiltByBit →", "More plugins":"Plugin lainnya", "Endless dungeon with 200 waves, parties, run XP and roguelike skill picks.":"Dungeon tanpa akhir 200 wave, party, Run XP, dan pilihan skill ala roguelike.", "Race system with levels 1–300, evolutions and MythicLib stats.":"Sistem ras dengan level 1–300, evolusi, dan stat MythicLib.", "Tool modules, a multitool with awakening, recycling and capsules.":"Modul alat, multitool dengan awakening, daur ulang, dan kapsul.", "A custom enchanting table interface on top of AdvancedEnchantments.":"Antarmuka enchantment table custom di atas AdvancedEnchantments.", "Drill mining with fuel, pickaxe power and ore regeneration.":"Tambang dengan drill: bahan bakar, pickaxe power, dan regenerasi ore.", "Item leveling, custom stats and element fusion for MMOItems.":"Level item, stat custom, dan fusion elemen untuk MMOItems.", "NPC merchant shops with an in-game GUI editor and multiple currencies.":"Toko NPC dengan editor GUI di game dan banyak mata uang.", "Armor wardrobe for MMOItems with anti-duplication protection.":"Lemari armor untuk MMOItems dengan perlindungan anti-dupe.", "MythicMobs mob":"Mob MythicMobs", "Nexo item":"Item Nexo", "Download":"Unduh", "Critical power (%)":"Critical power (%)", "Armor":"Armor", "Armor toughness":"Armor toughness", "Max health":"Darah maksimal", "Movement speed":"Kecepatan jalan", "Lifesteal (%)":"Lifesteal (%)", "Required level":"Level minimal", "Tier":"Tier", "Enchants (name level, one per line)":"Enchant (nama level, satu per baris)", "Ability":"Ability", "Ability trigger":"Pemicu ability", "Ability cooldown":"Cooldown ability", "Particle shape":"Bentuk partikel", "Potion effect":"Efek potion", "Effect duration (seconds)":"Durasi efek (detik)", "Burn (seconds)":"Terbakar (detik)", "Knock up":"Lempar ke atas", "Heal caster":"Heal pengguna", "Lightning":"Petir", "Message to nearby players":"Pesan ke pemain sekitar", "Mob name":"Nama mob", "Mob type":"Jenis mob", "Health":"Darah", "Boss bar":"Boss bar", "Boss bar color":"Warna boss bar", "Skill to use":"Skill yang dipakai", "Every (seconds)":"Setiap (detik)", "Texture path":"Path texture", "Parent model":"Parent model",
  "Item type":"Tipe item", "Stats":"Stat", "Enchants":"Enchant", "Abilities":"Ability", "+ Add stat":"+ Tambah stat", "+ Add enchant":"+ Tambah enchant", "+ Add ability":"+ Tambah ability", "Caster conditions":"Condition pengguna", "Target conditions":"Condition target", "+ Add condition":"+ Tambah condition", "Mechanics (run from top to bottom)":"Mechanic (jalan dari atas ke bawah)", "+ Add mechanic":"+ Tambah mechanic", "+ Add skill":"+ Tambah skill", "Skills":"Skill", "Faction":"Faction", "Follow range":"Jarak kejar", "Knockback resistance (0-1)":"Tahan knockback (0-1)", "Despawn when far":"Hilang saat jauh", "Silent":"Tanpa suara", "Block vanilla drops":"Matikan drop vanilla", "Equipment (item SLOT, one per line)":"Perlengkapan (item SLOT, satu per baris)", "Drops (item amount chance, one per line)":"Drop (item jumlah peluang, satu per baris)", "Model path (optional)":"Path model (opsional)", "Wearable slot":"Slot pakai", "Max stack size":"Maksimal tumpukan", "Reference":"Referensi",
  "Download CV":"Unduh CV",
  "Fill in the form, then copy the config or command. Always test on a test server first.":"Isi form, lalu salin config atau command-nya. Selalu tes dulu di server test.", "Give item (command)":"Give item (command)", "Summon mob (command)":"Summon mob (command)", "Effects (command)":"Efek (command)", "Target":"Target", "Amount":"Jumlah", "Enchant glint":"Kilau enchant", "Enchants (up to 255)":"Enchant (sampai 255)", "Attribute modifiers":"Atribut tambahan", "+ Add attribute":"+ Tambah atribut", "Effects":"Efek", "+ Add effect":"+ Tambah efek", "Health (max 1024)":"Darah (maks 1024)", "Size (scale)":"Ukuran (scale)", "Never despawn":"Tidak despawn", "Glowing":"Menyala", "Hide particles":"Sembunyikan partikel", "Color":"Warna",
  "Need a custom skill, item or plugin?":"Butuh skill, item, atau plugin custom?", "I can build it for your server.":"Saya bisa buatkan untuk server kamu.", "Hire me":"Pakai jasa saya",
  "Item and mob textures are loaded from a public asset archive and belong to Mojang Studios. Not affiliated with Mojang or Microsoft.":"Tekstur item dan mob dimuat dari arsip aset publik dan merupakan milik Mojang Studios. Tidak berafiliasi dengan Mojang atau Microsoft.",
  "Equipment":"Perlengkapan",
  "Main hand":"Tangan utama",
  "Off hand":"Tangan kiri",
  "Head":"Kepala",
  "Chest":"Badan",
  "Legs":"Kaki",
  "Feet":"Sepatu",
  "Clear":"Kosongkan",
  "Armor shows on humanoid mobs. Custom item names are allowed.":"Armor tampil pada mob berbentuk manusia. Nama item custom boleh dipakai.",
  "Need something more custom?":"Butuh yang lebih custom?",
  "Get in touch":"Hubungi saya",
  "Fill in the form, then copy the result. Always test on a test server first.":"Isi formnya, lalu salin hasilnya. Selalu tes dulu di server percobaan.",
  "Text":"Teks",
  "Output format":"Format hasil",
  "Letters per color":"Huruf per warna",
  "Bold":"Tebal",
  "Italic":"Miring",
  "Underline":"Garis bawah",
  "Strikethrough":"Coret",
  "+ Add color":"+ Tambah warna",
  "Random":"Acak",
  "Reverse":"Balik",
  "Click anywhere for music":"Klik di mana saja untuk musik"
};

const texts = [];
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (walker.nextNode()) {
  const node = walker.currentNode;
  const key = node.nodeValue.replace(/\s+/g, ' ').trim();
  if (key && ID[key] && !node.parentElement.closest('script, textarea, pre')) texts.push({ node, en: node.nodeValue, key });
}

let lang = localStorage.getItem('lang') === 'id' ? 'id' : 'en';
const t = s => (lang === 'id' && ID[s]) || s;

function applyLang() {
  texts.forEach(x => {
    x.node.nodeValue = lang === 'id' ? x.en.replace(x.en.trim(), () => ID[x.key]) : x.en;
  });
  document.documentElement.lang = lang;
  document.querySelector('.lang').textContent = lang === 'id' ? 'EN' : 'ID';
  updateMail();
}

const TEMPLATES = {
  plugin: {
    en: ['Custom plugin request', 'Hi CooBy,\n\nI need a custom plugin for my server.\n\nServer version:\nFeature I want:\nBudget:\nDeadline:\n\nThanks!'],
    id: ['Permintaan plugin custom', 'Halo CooBy,\n\nSaya butuh plugin custom untuk server saya.\n\nVersi server:\nFitur yang diinginkan:\nBudget:\nDeadline:\n\nTerima kasih!']
  },
  pack: {
    en: ['Resource pack setup', 'Hi CooBy,\n\nI need help setting up resource pack content.\n\nServer version:\nPlugin (Nexo / ItemsAdder / Oraxen):\nNumber of items:\nDeadline:\n\nThanks!'],
    id: ['Pemasangan resource pack', 'Halo CooBy,\n\nSaya butuh bantuan memasang konten resource pack.\n\nVersi server:\nPlugin (Nexo / ItemsAdder / Oraxen):\nJumlah item:\nDeadline:\n\nTerima kasih!']
  },
  job: {
    en: ['Developer position', 'Hi CooBy,\n\nWe are looking for a developer for our server.\n\nServer name:\nRole:\nHours per week:\nPayment:\n\nAre you interested?'],
    id: ['Lowongan developer', 'Halo CooBy,\n\nKami mencari developer untuk server kami.\n\nNama server:\nPosisi:\nJam per minggu:\nBayaran:\n\nApakah kamu tertarik?']
  }
};

function updateMail() {
  document.querySelectorAll('.tpl').forEach(card => {
    const [subject, body] = TEMPLATES[card.dataset.tpl][lang];
    card.querySelector('.mail').href = 'mailto:coobylah@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });
}

function copyText(text, button) {
  const done = () => {
    const before = button.textContent;
    if (button.dataset.busy) return;
    button.dataset.busy = '1';
    button.textContent = t('Copied!');
    setTimeout(() => { button.textContent = before; delete button.dataset.busy; }, 1500);
  };
  const fallback = () => {
    const area = document.createElement('textarea');
    area.value = text;
    document.body.appendChild(area);
    area.select();
    if (document.execCommand('copy')) done();
    area.remove();
  };
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
}

document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => copyText(b.dataset.copy, b)));
document.querySelectorAll('.copymsg').forEach(b => b.addEventListener('click', () => copyText(TEMPLATES[b.closest('.tpl').dataset.tpl][lang][1], b)));
document.querySelector('.lang').addEventListener('click', () => {
  lang = lang === 'id' ? 'en' : 'id';
  localStorage.setItem('lang', lang);
  applyLang();
});
applyLang();
