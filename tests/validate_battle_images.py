from pathlib import Path
from PIL import Image
P=Path(r"C:\Users\gate\Documents\Asater-Btaqat\assets\battle")
names=["hero-blueflame","hero-lightning","hero-sun","hero-stormbeast","hero-illusion","foe-star","foe-time","foe-night","foe-life","foe-void"]
for n in names:
 p=P/"characters"/(n+".webp")
 im=Image.open(p)
 if im.size!=(512,768) or im.mode!="RGBA":raise SystemExit("BAD_SPRITE "+n+" "+str(im.size)+" "+im.mode)
 lo,hi=im.getchannel("A").getextrema()
 if lo!=0 or hi<200:raise SystemExit("ALPHA_MISSING "+n+" "+str((lo,hi)))
 print("SPRITE_OK",n,im.size,im.mode,im.getchannel("A").getbbox(),p.stat().st_size)
arena=Image.open(P/"arena-showdown.webp")
if arena.size!=(768,768):raise SystemExit("BAD_ARENA_SIZE "+str(arena.size))
print("ARENA_OK",arena.size,arena.mode)
for n in ["fire","ice","lightning","shadow"]:
 im=Image.open(P/"fx"/("impact-"+n+".webp"))
 if im.size!=(512,512):raise SystemExit("BAD_FX "+n+" "+str(im.size))
 print("FX_OK",n,im.size,im.mode)
print("BATTLE_ASSET_IMAGE_VALIDATION_PASS")
