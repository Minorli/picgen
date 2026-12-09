from __future__ import annotations

import json
import subprocess
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[1]


def test_canvas_effects_mjs_presets_filters_colors_and_auto_contrast() -> None:
    script = """
import * as fx from './static/canvas-effects.mjs';

const hexShort = fx.normalizeHexColor('#f0a');
const hexLong = fx.normalizeHexColor('#faf4e4');
const hexFallback = fx.normalizeHexColor('not-a-color', '#181C22');

const darkTrue = fx.isDarkTextColor('#181C22');
const darkFalse = fx.isDarkTextColor('#FAF4E4');

const adj = fx.createDefaultImageAdjustments({ defaultMaskMode: 'dual-vertical' });
const filterNone = fx.buildCanvasToneFilter(adj);

const whiteGuard = fx.applyFoolproofTonePreset(adj, 'white-text-guard', { defaultMaskMode: 'dual-vertical' });
const filterActive = fx.buildCanvasToneFilter(adj);

const mistPreset = fx.applyFoolproofTonePreset(adj, 'dark-text-mist', { defaultMaskMode: 'left' });
const mistRgb = fx.resolveMaskRgb(adj);

// Mock ctx for recommendSmartTextColorForRegion: bright sky, dark forest, and high-variance checker
function makeMockCtx(pixelFn) {
  return {
    getImageData(_x, _y, w, h) {
      const arr = new Uint8ClampedArray(w * h * 4);
      for (let i = 0; i < w * h; i += 1) {
        const [r, g, b] = pixelFn(i, w * h);
        arr[i * 4] = r;
        arr[i * 4 + 1] = g;
        arr[i * 4 + 2] = b;
        arr[i * 4 + 3] = 255;
      }
      return { data: arr };
    },
  };
}

const sampleBox = { x: 100, y: 200, width: 800, height: 180 };
const recBright = fx.recommendSmartTextColorForRegion(
  makeMockCtx(() => [242, 246, 250]), 1200, 1600, sampleBox,
);
const recDark = fx.recommendSmartTextColorForRegion(
  makeMockCtx(() => [20, 36, 28]), 1200, 1600, sampleBox,
);
const recChecker = fx.recommendSmartTextColorForRegion(
  makeMockCtx((idx) => (idx % 2 === 0 ? [250, 250, 250] : [12, 14, 18])),
  1200,
  1600,
  { x: 100, y: 200, width: 800, height: 180 },
);

console.log(JSON.stringify({
  swatchCount: fx.DESIGNER_TEXT_SWATCHES.length,
  hexShort,
  hexLong,
  hexFallback,
  darkTrue,
  darkFalse,
  filterNone,
  filterActive,
  whiteGuardColor: whiteGuard.suggestedTextColor,
  mistTone: adj.maskTone,
  mistColor: mistPreset.suggestedTextColor,
  mistRgb,
  recBright,
  recDark,
  recChecker,
}));
"""
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        cwd=ROOT_DIR,
        check=True,
        capture_output=True,
        text=True,
    )
    res = json.loads(proc.stdout.strip())
    assert res["swatchCount"] == 12
    assert res["hexShort"] == "#FF00AA"
    assert res["hexLong"] == "#FAF4E4"
    assert res["hexFallback"] == "#181C22"
    assert res["darkTrue"] is True
    assert res["darkFalse"] is False
    assert res["filterNone"] == "none"
    assert "brightness(0.880)" in res["filterActive"]
    assert "contrast(1.060)" in res["filterActive"]
    assert res["whiteGuardColor"] == "#FFFFFF"
    assert res["mistTone"] == "light-mist"
    assert res["mistColor"] == "#181C22"
    assert res["mistRgb"] == [250, 248, 243]

    # Bright sky -> dark ink text!
    assert res["recBright"]["titleColor"] == "#181C22"
    # Dark forest -> warm ivory + champagne gold!
    assert res["recDark"]["titleColor"] == "#FAF4E4"
    assert res["recDark"]["subColor"] == "#F5DFB0"
    # High-variance busy half-white/half-black -> outline anti-clash stroke!
    assert res["recChecker"]["effect"] == "outline"
