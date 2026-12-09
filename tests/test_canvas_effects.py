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


def test_partial_character_colors_reconcile_utf16_and_two_pass_rendering() -> None:
    script = """
import * as fx from './static/canvas-effects.mjs';

// 1. Apply partial color to indices 5..8 ("边境探秘") in "傣族风情 边境探秘"
const title1 = '傣族风情 边境探秘';
let c1 = fx.applyColorToCharIndices(title1, [], [4, 5, 6, 7, 8], '#F0B94B', '#FAF4E4');
// Index 4 is space -> must stay null; indices 5..8 -> '#F0B94B'
const spaceIsNull = c1[4] === null;
const paintedSlice = c1.slice(5, 9);

// Painting with base color resets back to null (cleanly bound to baseColor)
const resetTwo = fx.applyColorToCharIndices(title1, c1, [5, 6], '#FAF4E4', '#FAF4E4');

// 2. Edit reconciliation:
// 2a. Prepending "云南" shifts "边境探秘" +2 indices without losing highlight!
const editedPrefix = '云南傣族风情 边境探秘';
const cPrefix = fx.reconcileCharColorsOnTextEdit(title1, c1, editedPrefix, '#FAF4E4');

// 2b. Replacing "13" -> "14" inside colored phrase "13年" inherits gold highlight!
const promoOld = '定制旅行这件事\\n我们做了13年';
const promoColors = fx.applyColorToCharIndices(promoOld, [], [12, 13, 14], '#F0B94B', '#FFFFFF');
const promoNew = '定制旅行这件事\\n我们做了14年';
const promoReconciled = fx.reconcileCharColorsOnTextEdit(promoOld, promoColors, promoNew, '#FFFFFF');

// 2c. Inserting inside a uniformly colored phrase ("边境探秘" -> "边境大探秘") inherits highlight!
const midInserted = fx.reconcileCharColorsOnTextEdit(title1, c1, '傣族风情 边境大探秘', '#FAF4E4');

// 3. UTF-16 textarea selection with CRLF and surrogate-pair emoji
const rawCrlf = '✈️定制\\r\\n我们13年';
const idx13Start = rawCrlf.indexOf('13年');
const idx13End = idx13Start + 3;
const cpSel = fx.utf16SelectionToCodePointIndices(rawCrlf, idx13Start, idx13End);
const cpChars = fx.toCodePointChars(rawCrlf);
const selectedChars = cpSel.map((i) => cpChars[i]).join('');

// 4. Trimmed multi-line splitting preserves exact per-char colors
const padded = '  第一行标题  \\n\\n   第二行亮点  ';
const normPaddedChars = fx.toCodePointChars(padded);
const liangIdx = normPaddedChars.indexOf('亮');
const realPaddedColors = fx.applyColorToCharIndices(padded, [], [liangIdx, liangIdx + 1], '#00A876', '#FFFFFF');
const splitBoth = fx.splitStyledTextLines(padded, realPaddedColors, { trimMode: 'both', dropEmpty: true });

// 5. Two-pass multi-run drawStyledTextLine recording test (verifies all strokes precede all fills!)
const ops = [];
const mockCtx = {
  fillStyle: '',
  strokeStyle: '',
  shadowColor: 'transparent',
  shadowBlur: 0,
  shadowOffsetX: 0,
  shadowOffsetY: 0,
  lineWidth: 1,
  lineJoin: 'miter',
  miterLimit: 10,
  save() {},
  restore() {},
  measureText(str) {
    return { width: Array.from(str).length * 50 };
  },
  strokeText(str, x, y) {
    ops.push({ op: 'stroke', str, x, y, strokeStyle: this.strokeStyle, shadow: this.shadowColor });
  },
  fillText(str, x, y) {
    ops.push({ op: 'fill', str, x, y, fillStyle: this.fillStyle, shadow: this.shadowColor });
  },
};

fx.drawStyledTextLine(mockCtx, '傣族探秘', 100, 200, {
  color: '#FAF4E4',
  charColors: [null, null, '#F0B94B', '#F0B94B'],
  fontSize: 100,
  effect: 'outline',
  letterSpacing: 'normal',
});

console.log(JSON.stringify({
  spaceIsNull,
  paintedSlice,
  resetTwoSlice: resetTwo.slice(5, 9),
  cPrefixHead: cPrefix.slice(0, 7),
  cPrefixTail: cPrefix.slice(7, 11),
  promoReconciledTail: promoReconciled.slice(12, 15),
  midInsertedTail: midInserted.slice(5, 10),
  selectedChars,
  splitBoth,
  ops,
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
    assert res["spaceIsNull"] is True
    assert res["paintedSlice"] == ["#F0B94B", "#F0B94B", "#F0B94B", "#F0B94B"]
    assert res["resetTwoSlice"] == [None, None, "#F0B94B", "#F0B94B"]
    assert res["cPrefixHead"] == [None, None, None, None, None, None, None]
    assert res["cPrefixTail"] == ["#F0B94B", "#F0B94B", "#F0B94B", "#F0B94B"]
    assert res["promoReconciledTail"] == ["#F0B94B", "#F0B94B", "#F0B94B"]
    assert res["midInsertedTail"] == ["#F0B94B", "#F0B94B", "#F0B94B", "#F0B94B", "#F0B94B"]
    assert res["selectedChars"] == "13年"
    assert res["splitBoth"] == [
        {"text": "第一行标题", "charColors": [None, None, None, None, None]},
        {"text": "第二行亮点", "charColors": [None, None, None, "#00A876", "#00A876"]},
    ]
    # Verify Two-Pass PS rendering: strokes precede clean fills at x=100 and x=200
    assert [o["op"] for o in res["ops"]] == ["stroke", "stroke", "fill", "fill"]
    assert res["ops"][2]["str"] == "傣族" and res["ops"][2]["x"] == 100 and res["ops"][2]["fillStyle"] == "#FAF4E4"
    assert res["ops"][3]["str"] == "探秘" and res["ops"][3]["x"] == 200 and res["ops"][3]["fillStyle"] == "#F0B94B"
    assert res["ops"][2]["shadow"] == "transparent" and res["ops"][3]["shadow"] == "transparent"
