# أساطير البطاقات

لعبة بطاقات عربية لها إصداران منفصلان داخل المستودع.

## الإصدارات

- **إصدار المتصفح:** ملفات HTML وCSS وJavaScript في جذر المستودع. يتضمن 30 بطاقة أساسية، قتالًا تبادليًا، برج السماء، 15 بطاقة امتياز، و200 خصم افتراضي.
- **إصدار Godot:** المشروع داخل `godot/`، مبني على Godot 4.7.2، وينقل قواعد القتال والبرج والخصوم الافتراضيين إلى محرك Godot. حفظه محلي داخل بيانات التطبيق. يتضمن الآن خلفية فانتازيا متحركة، أطلالًا عائمة وأختامًا سحرية، صور حراس مرسومة برمجيًا بلوحات ألوان عنصرية مميزة، ومؤثرات قتال منفصلة للنار والجليد والبرق والظل والنور.

الإصداران منفصلان حاليًا؛ لا توجد مزامنة تقدم تلقائية بينهما.

## النموذج الأولي للقتال المباشر

الملف `realtime.html` تجربة Canvas مستقلة لقتال مسارات ضد خصم آلي. ليست مربوطة بقائمة اللعبة الأساسية أو بتشكيلة اللاعب وحفظه، ولا تحتوي على اتصال لاعب ضد لاعب عبر الإنترنت.

## الحسابات والبيانات السحابية

إصدار المتصفح يستخدم Supabase لتسجيل Google وحفظ ملف اللاعب وطابور البحث عن خصم. إصدار Godot يحفظ محليًا فقط. تفاصيل عقد قاعدة البيانات المقترح وحدود التكامل موجودة في `supabase/README.md`.

## تشغيل إصدار Godot

1. ثبّت Godot 4.7.2.
2. افتح مجلد `godot/` كمشروع.
3. شغّل المشهد الرئيسي.

لتجهيز الخط العربي على Windows من دون صلاحيات مدير:

```powershell
powershell -ExecutionPolicy Bypass -File .\godot\prepare-font.ps1
```

## الاختبارات

اختبارات Godot:

```powershell
Godot_v4.7.2-stable_win64_console.exe --headless --editor --path godot --quit
Godot_v4.7.2-stable_win64_console.exe --headless --path godot --script res://tests/test_rules.gd
```

تُنفذ اختبارات Godot تلقائيًا عبر GitHub Actions عند تغيير ملفات `godot/` أو فتح طلب دمج يتضمنها.

اختبارات إصدار المتصفح:

```bash
node --check modes.js
node --check duel.js
node tests/game-invariants.mjs
```

## نشر الويب

إصدار المتصفح يُنشر من جذر المستودع كملفات ثابتة.

إصدار Godot للويب يُبنى من مجلد `godot/` باستخدام:

```bash
cd godot
bash build-web.sh
```

ينتج البناء ملفات الويب داخل `godot/build/web` ويضغط WebAssembly بصيغة Brotli مع ترويسات Vercel الصحيحة.

## ما لم يكتمل بعد

- مزامنة أدوار وهجمات PvP بين لاعبين حقيقيين؛ زر المواجهة المباشرة في إصدار المتصفح يبقى معطّلًا حتى تنفيذها.
- ربط إصدار Godot بالحسابات والحفظ السحابي؛ إصدار Godot يحفظ محليًا فقط.
- تصدير Android؛ إعداد التصدير الحالي للويب فقط.
- الرسوم الفنية النهائية للبطاقات والشخصيات، والتحريك والمؤثرات الصوتية.
- اختبار اللعب الرسومي واللمس على أجهزة هاتف فعلية.

## Persistent 5v5 battle stage

The battle screen now uses a persistent circular arena with the opposing five-fighter teams standing on either side of a glowing center divider. Fighter art is generated locally on Kamal-PC using DreamShaper 8 and the GTX 1660 SUPER, then processed into transparent WebP sprites. Each fighter keeps its real card portrait, name, and health display. Selecting a friendly fighter and an enemy target launches a full-screen attack scene with locally generated fire, ice, lightning, and shadow impact effects.

Generated game assets are stored under `assets/battle/`; original PNG masters and generation logs remain under `C:\Users\gate\sd.cpp\battle-art` and `C:\Users\gate\sd.cpp\world-logs`.

### Additional integrity checks

- `node tests/inline-script-syntax.mjs`
- `node tests/arena-stage-invariants.mjs`
- `node tests/project-integrity.mjs`
- `python tests/validate_battle_images.py`

## Cinematic fighter motion

The attack camera now animates full-body fighters lunging from opposite sides, with target recoil, dodge and block reactions, camera shake, and eight distinct visual skill signatures (flame, lightning, radiant, illusion, beast, void, time, and life). Match victories and defeats receive a short formation-and-banner sequence before the existing result screen. Motion respects reduced-motion preferences. The implementation is CSS-first and uses the existing locally generated transparent fighter art and impact effects.

Run `node tests/battle-motion-invariants.mjs` for motion/outcome checks.

### Mobile battle readability correction

The battle camera uses a true 1:1 circular arena at phone widths. Full-body transparent fighter renders are shown without the overlapping card-face thumbnail; the player and opponent use opposite, longer dash animations. Impact art is clipped to the circular stage, impact lettering is scaled to preserve character visibility, and the win/loss banner has its own entrance animation. Verified in headless Chromium at 390×844: arena ratio 1.00, fighter/effect assets loaded, player dash `heroDashRight`, enemy dash `heroDashLeft`, victory banner shown and cleared, with no page errors.

## Classic sand arena — December 2026

The browser battle stage now uses a locally generated, old-style oval stone-and-sand gladiator arena rather than the ornate floating platform. The generated 768×768 background is stored at `assets/battle/classic-sand-arena.webp` and was produced on Kamal-PC with DreamShaper 8 through stable-diffusion.cpp and the GTX 1660 SUPER.

The 5v5 fighters stand directly on the sand in two opposing formations. Fighter portrait thumbnails, card frames, per-fighter panels, outer arena borders, and the old pedestal overlay have been removed from the persistent stage and attack cut-in. The attack camera reuses the same sand arena.

The ten original full-body fighter PNG masters were reprocessed with edge-connected background segmentation (instead of the old green-channel key that damaged armor and limbs), converted to transparent WebP, and integrated under `assets/battle/characters/`. Their output dimensions remain 512×768 with alpha. The raw masters, clean cutouts, generation scripts, and logs are kept locally in `C:Usersgatesd.cppattle-art` and `C:Usersgatesd.cppworld-logs`.

Browser checks at 390×844 verify: one borderless sand arena, five fighters on each side, all ten full-body assets load with transparency, selecting a player and target launches the cinematic attack, and the opponent responds after the player's attack without JavaScript errors.

## Stability and accessibility hardening — December 2026

- The browser game now remains playable in local mode if the optional Supabase CDN is unavailable; cloud sign-in is disabled gracefully instead of preventing the game from starting.
- Local profile writes are guarded against browser storage errors. Cloud profile updates are event-driven by actual profile changes instead of an unnecessary 15-second write poll.
- The Google sign-in button has one guarded event handler, avoiding duplicate OAuth requests.
- Main and realtime game viewports allow pinch zoom and use viewport-fit=cover for modern phone safe areas.
- The browser validation workflow now checks every tests/*.mjs regression suite, all game JavaScript entrypoints, and generated battle-image integrity.
- GitHub Pages stages only the browser runtime and game assets; the separate 39.5 MB Godot WASM build and three unused arena PNG masters are excluded from the phone download. The measured staged site is about 6.3 MB.
- The standalone real-time mode rescales heroes, units, effects, and turrets after screen rotation, supports Arrow/WASD movement, and keeps its controls usable on short phone screens.
- The Godot Web export shell now identifies Arabic, respects phone safe areas, and allows pinch zoom.
- Local regression coverage includes offline startup, unavailable storage, unique DOM IDs, local asset references, deck building, and mobile/desktop 5v5 attack cycles.

Run the complete browser source checks with: for test in tests/*.mjs; do node "$test"; done

Run the Godot checks separately using the commands above.
