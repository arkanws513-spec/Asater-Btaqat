# Cinematic world artwork

Original fantasy environments and combat VFX generated locally for Asater-Btaqat on Kamal's NVIDIA GTX 1660 SUPER.

## Main screens
- \`opening.webp\`: cinematic intro
- \`home.webp\`: world/home screen
- \`menu.webp\`: main menu panel environment
- \`arena.webp\`: battle arena
- \`tower.webp\`: Sky Tower exterior

## Sky Tower realms
The 50 floors are grouped into ten visual realms, five floors per realm:
1. Dawn Citadel — floors 1–5
2. Ember Dominion — floors 6–10
3. Eternal Frost — floors 11–15
4. Verdant Realm — floors 16–20
5. Storm Throne — floors 21–25
6. Shadow Veil — floors 26–30
7. Abyssal Depths — floors 31–35
8. Sunken Sands — floors 36–40
9. Celestial Sanctum — floors 41–45
10. Dragon Emperor's Summit — floors 46–50

## Combat effects
- \`fx-fire.webp\`
- \`fx-ice.webp\`
- \`fx-lightning.webp\`
- \`fx-shadow.webp\`
- \`fx-finisher.webp\`

All environments are optimized WebP files. Environment images are 768×512; VFX images are 512×512. Original PNG masters are retained locally and are not included in the repository.

Model source: https://huggingface.co/Yntec/Dreamshaper8

Model license: CreativeML OpenRAIL-M. Review the model card and license restrictions before commercial distribution.

## Full-screen cinematic intro sequence
Ten original vertical 512x768 fantasy frames are stored in `intro/` and played as a full-screen story sequence. The first five frames hold for 2.5 seconds each; the remaining frames accelerate progressively (1.7s, 1.4s, 1.1s, 0.85s, 0.7s), then the Arabic title and `ابدأ الرحلة` button appear. Source PNG masters and the local generation scripts remain on Kamal-PC; optimized WebP files are included in the game.


## Sky Tower cinematic entrance
Eight original 512×768 portrait full-screen frames are stored in `tower-intro/` and generated locally on the GTX 1660 SUPER using the same DreamShaper 8 / stable-diffusion.cpp Vulkan pipeline as the main world artwork. The sequence opens on the distant tower, approaches the cloud sea and golden gates, ascends through the crystal spires, reveals the heavenly sanctum and summit, then ends on the complete tower. The first five scenes hold longer; the final three accelerate progressively. The Arabic title `برج السماء` and `ادخل برج السماء` button appear after the last frame. The intro can be skipped.

The tower dashboard now opens at the top of its own screen, with the current mission and quick actions for the deck, stat upgrades, and owned cards visible immediately on a 390×844 mobile viewport. The realm map remains available below. The screen hierarchy was corrected so the tower and PvP screens are siblings of the battle screen inside the main app container, rather than being detached below it.
