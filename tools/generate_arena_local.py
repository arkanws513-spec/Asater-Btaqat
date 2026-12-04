import os
os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")
from pathlib import Path
import torch
from PIL import Image, ImageStat
from diffusers import StableDiffusionPipeline, DPMSolverMultistepScheduler

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "battle" / "arena-local-generated.png"
MODEL = "stable-diffusion-v1-5/stable-diffusion-v1-5"

if not torch.cuda.is_available():
    raise RuntimeError("CUDA GPU is not available; refusing CPU generation")
print("GPU:", torch.cuda.get_device_name(0), flush=True)
pipe = StableDiffusionPipeline.from_pretrained(
    MODEL, torch_dtype=torch.float32, variant="fp16", use_safetensors=True,
    safety_checker=None, requires_safety_checker=False
)
pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config)
pipe.enable_attention_slicing("max")
pipe.enable_vae_slicing()
pipe.enable_model_cpu_offload()

prompt = (
    "Photorealistic 3D fantasy game arena, strict top down orthographic view of an "
    "ancient ruined stone courtyard, open pale limestone fighting floor, broken low "
    "stone walls, clusters of glowing violet and sapphire crystals, patches of moss, "
    "detailed weathered stone tiles, cinematic lighting, realistic materials, no people"
)
negative = (
    "angled view, horizon, modern, swimming pool, text, letters, watermark, "
    "people, warriors, blurry, low detail, flat cartoon, frame, border"
)
print("Generating 768x768 arena locally on GTX GPU in FP32...", flush=True)
generator = torch.Generator(device="cpu").manual_seed(93471)
with torch.inference_mode():
    result = pipe(
        prompt=prompt, negative_prompt=negative, width=768, height=768,
        num_inference_steps=30, guidance_scale=6.5, generator=generator
    ).images[0].convert("RGB")

stats = ImageStat.Stat(result)
spread = sum(stats.stddev) / 3
if spread < 12:
    raise RuntimeError(f"Generated image failed visual sanity check: {stats.stddev}")
result.save(OUT, format="PNG", optimize=True)
webp = OUT.with_suffix(".webp")
result.save(webp, format="WEBP", quality=94, method=6)
print("IMAGE_VALID: mean=", stats.mean, "stddev=", stats.stddev, "spread=", spread, flush=True)
print("SAVED:", OUT, result.size, OUT.stat().st_size, flush=True)
print("SAVED:", webp, webp.stat().st_size, flush=True)
