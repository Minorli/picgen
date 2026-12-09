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


def test_char_scales_decos_reconcile_all_and_pass0_1_2_mixed_typography() -> None:
    script = """
import * as fx from './static/canvas-effects.mjs';

// 1. Presets & normalizers for charScales and charDecos
const scalePresetCount = fx.CHAR_SCALE_PRESETS.length;
const decoPresetCount = fx.CHAR_DECO_PRESETS.length;
const presetsFrozen = Object.isFrozen(fx.CHAR_SCALE_PRESETS) && Object.isFrozen(fx.CHAR_DECO_PRESETS);

const rawScaleSample = fx.normalizeCharScales('A B C D E F G', [
  1.254, null, 1.02, null, 0.8, null, 1, null, 2.4, null, 0.5, null, 1.42,
]);

const text = '立减 3000 元 10日游';
const cp = fx.toCodePointChars(text);
const idx3000 = [3, 4, 5, 6];
const idx10ri = [10, 11, 12];

let scales = fx.applyScaleToCharIndices(text, [], [2, ...idx3000], 1.42);
scales = fx.applyScaleToCharIndices(text, scales, idx10ri, 1.25);
const hasScalesBeforeReset = fx.hasCustomCharScales(text, scales);
const scalesAfterPartialReset = fx.applyScaleToCharIndices(text, scales, idx10ri, 1);

let decos = fx.applyDecoToCharIndices(text, [], [2, ...idx3000], 'pill-orange');
decos = fx.applyDecoToCharIndices(text, decos, idx10ri, { type: 'marker', bg: '#f0b94b' });
const hasDecosBeforeReset = fx.hasCustomCharDecos(text, decos);
const decosAfterReset = fx.applyDecoToCharIndices(text, decos, [...idx3000, ...idx10ri], 'none');
const hasDecosAfterReset = fx.hasCustomCharDecos(text, decosAfterReset);

// 2. reconcileAllCharStylesOnTextEdit (prefix, suffix, and in-word replacement)
const promoOld = '定制旅行\\n我们做了13年';
const oldIdx = [9, 10, 11]; // '1', '3', '年'
const prevStyles = {
  charColors: fx.applyColorToCharIndices(promoOld, [], oldIdx, '#F0B94B', '#FFFFFF'),
  charScales: fx.applyScaleToCharIndices(promoOld, [], oldIdx, 1.42),
  charDecos: fx.applyDecoToCharIndices(promoOld, [], oldIdx, 'marker-gold'),
};

// 2a. In-word edit: "13年" -> "14年" inherits color + scale + deco!
const promoMid = '定制旅行\\n我们做了14年';
const recMid = fx.reconcileAllCharStylesOnTextEdit(promoOld, prevStyles, promoMid, '#FFFFFF');

// 2b. Prefix + suffix edit: "6人游定制旅行\\n我们做了14年啦" shifts indices cleanly!
const promoShifted = '6人游定制旅行\\n我们做了14年啦';
const recShifted = fx.reconcileAllCharStylesOnTextEdit(promoMid, recMid, promoShifted, '#FFFFFF');

// 3. splitStyledTextLines with charScales & charDecos
const splitRich = fx.splitStyledTextLines(promoMid, recMid.charColors, {
  trimMode: 'both',
  dropEmpty: true,
  charScales: recMid.charScales,
  charDecos: recMid.charDecos,
});

// 4. Mixed-scale + internal-space pill bridging + marker Pass 0 / Pass 1 / Pass 2 rendering
// Line: "DAY 1 探秘10日"
// - "DAY" (0,1,2) and "1" (4) have pill-orange (" " at 3 must bridge into ONE unified pill!)
// - "10日" (8,9,10) has scale 1.42 + color #F0B94B + marker-gold
const richLine = 'DAY 1 探秘10日';
const richColors = fx.applyColorToCharIndices(richLine, [], [8, 9, 10], '#F0B94B', '#FAF4E4');
const richScales = fx.applyScaleToCharIndices(richLine, [], [8, 9, 10], 1.42);
let richDecos = fx.applyDecoToCharIndices(richLine, [], [0, 1, 2, 4], 'pill-orange');
richDecos = fx.applyDecoToCharIndices(richLine, richDecos, [8, 9, 10], 'marker-gold');

const renderOps = [];
const richCtx = {
  font: '700 100px "Noto Serif SC", serif',
  globalAlpha: 1,
  fillStyle: '',
  strokeStyle: '',
  shadowColor: 'transparent',
  shadowBlur: 0,
  shadowOffsetX: 0,
  shadowOffsetY: 0,
  lineWidth: 1,
  lineJoin: 'miter',
  miterLimit: 10,
  _pendingRect: null,
  save() {},
  restore() {},
  measureText(str) {
    const m = /(\\d+)px/.exec(this.font);
    const px = m ? Number(m[1]) : 100;
    return { width: Array.from(str).length * (px * 0.5) };
  },
  beginPath() {
    this._pendingRect = null;
  },
  roundRect(x, y, w, h, r) {
    this._pendingRect = { x, y, w, h, r };
  },
  fill() {
    if (this._pendingRect) {
      renderOps.push({
        op: 'deco-rect',
        ...this._pendingRect,
        fillStyle: this.fillStyle,
        alpha: this.globalAlpha,
        shadow: this.shadowColor,
      });
      this._pendingRect = null;
    }
  },
  strokeText(str, x, y) {
    renderOps.push({
      op: 'stroke',
      str,
      x,
      y,
      font: this.font,
      strokeStyle: this.strokeStyle,
      alpha: this.globalAlpha,
    });
  },
  fillText(str, x, y) {
    renderOps.push({
      op: 'fill',
      str,
      x,
      y,
      font: this.font,
      fillStyle: this.fillStyle,
      shadow: this.shadowColor,
      alpha: this.globalAlpha,
    });
  },
};

const plainWidth = fx.measureStyledTextWidth(richCtx, richLine, 100, 'normal');
const richWidth = fx.measureStyledTextWidth(richCtx, richLine, 100, 'normal', {
  charScales: richScales,
  charDecos: richDecos,
});
const metrics = fx.measureStyledLineMetrics(richCtx, richLine, 100, 'normal', {
  charScales: richScales,
  charDecos: richDecos,
});
const plainMetrics = fx.measureStyledLineMetrics(richCtx, richLine, 100, 'normal');

fx.drawStyledTextLine(richCtx, richLine, 100, 200, {
  color: '#FAF4E4',
  charColors: richColors,
  charScales: richScales,
  charDecos: richDecos,
  fontSize: 100,
  effect: 'outline',
  letterSpacing: 'normal',
});

console.log(JSON.stringify({
  scalePresetCount,
  decoPresetCount,
  presetsFrozen,
  rawScaleSample,
  spaceScaleIsNull: scales[2] === null,
  scales3000: scales.slice(3, 7),
  scales10ri: scales.slice(10, 13),
  hasScalesBeforeReset,
  scalesAfterPartialReset10ri: scalesAfterPartialReset.slice(10, 13),
  spaceDecoIsNull: decos[2] === null,
  decos3000: decos.slice(3, 7),
  decos10ri: decos.slice(10, 13),
  hasDecosBeforeReset,
  hasDecosAfterReset,
  recMidTail: {
    colors: recMid.charColors.slice(9, 12),
    scales: recMid.charScales.slice(9, 12),
    decos: recMid.charDecos.slice(9, 12),
  },
  recShiftedSpan: {
    colors: recShifted.charColors.slice(12, 15),
    scales: recShifted.charScales.slice(12, 15),
    decos: recShifted.charDecos.slice(12, 15),
    trailingLa: [
      recShifted.charColors[15],
      recShifted.charScales[15],
      recShifted.charDecos[15],
    ],
  },
  splitRich,
  plainWidth,
  richWidth,
  metrics,
  plainMetrics,
  restoredFont: richCtx.font,
  restoredAlpha: richCtx.globalAlpha,
  renderOps,
  cpLen: cp.length,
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

    assert res["scalePresetCount"] == 3
    assert res["decoPresetCount"] == 7
    assert res["presetsFrozen"] is True
    assert res["rawScaleSample"] == [
        1.25,
        None,
        None,
        None,
        0.8,
        None,
        None,
        None,
        None,
        None,
        None,
        None,
        1.42,
    ]
    assert res["spaceScaleIsNull"] is True
    assert res["scales3000"] == [1.42, 1.42, 1.42, 1.42]
    assert res["scales10ri"] == [1.25, 1.25, 1.25]
    assert res["hasScalesBeforeReset"] is True
    assert res["scalesAfterPartialReset10ri"] == [None, None, None]

    assert res["spaceDecoIsNull"] is True
    assert res["decos3000"] == [{"type": "pill", "bg": "#E64106"}] * 4
    assert res["decos10ri"] == [{"type": "marker", "bg": "#F0B94B"}] * 3
    assert res["hasDecosBeforeReset"] is True
    assert res["hasDecosAfterReset"] is False

    # Reconciled "13年" -> "14年" keeps color, scale, and deco across all 3 chars
    assert res["recMidTail"]["colors"] == ["#F0B94B", "#F0B94B", "#F0B94B"]
    assert res["recMidTail"]["scales"] == [1.42, 1.42, 1.42]
    assert res["recMidTail"]["decos"] == [{"type": "marker", "bg": "#F0B94B"}] * 3

    # Shifted prefix (+3 chars) + appended suffix ("啦" unstyled)
    assert res["recShiftedSpan"]["colors"] == ["#F0B94B", "#F0B94B", "#F0B94B"]
    assert res["recShiftedSpan"]["scales"] == [1.42, 1.42, 1.42]
    assert res["recShiftedSpan"]["decos"] == [{"type": "marker", "bg": "#F0B94B"}] * 3
    assert res["recShiftedSpan"]["trailingLa"] == [None, None, None]

    # splitStyledTextLines with rich options
    assert len(res["splitRich"]) == 2
    assert res["splitRich"][1]["text"] == "我们做了14年"
    assert res["splitRich"][1]["charScales"] == [None, None, None, None, 1.42, 1.42, 1.42]
    assert res["splitRich"][1]["charDecos"][4:] == [{"type": "marker", "bg": "#F0B94B"}] * 3

    # Line metrics & exact width matching (8 chars @ 50px + 3 chars @ 71px + 2 * 12px pill padX = 637px)
    assert res["plainWidth"] == 550
    assert res["richWidth"] == 637
    assert res["metrics"] == {"width": 637, "maxScale": 1.42, "lineAscentBoost": 34}
    assert res["plainMetrics"] == {"width": 550, "maxScale": 1, "lineAscentBoost": 0}
    assert res["restoredFont"] == '700 100px "Noto Serif SC", serif'
    assert res["restoredAlpha"] == 1

    # Verify Pass 0 -> Pass 1 -> Pass 2 ordering and geometry
    ops = res["renderOps"]
    deco_ops = [o for o in ops if o["op"] == "deco-rect"]
    stroke_ops = [o for o in ops if o["op"] == "stroke"]
    fill_ops = [o for o in ops if o["op"] == "fill"]

    assert [o["op"] for o in ops] == (
        ["deco-rect"] * len(deco_ops) + ["stroke"] * len(stroke_ops) + ["fill"] * len(fill_ops)
    )
    # Internal space in "DAY 1" bridged into ONE unified pill + ONE marker on "10日" = 2 Pass-0 rects
    assert len(deco_ops) == 2
    pill_op, marker_op = deco_ops[0], deco_ops[1]
    assert pill_op["fillStyle"] == "#E64106" and pill_op["alpha"] == 0.94
    assert pill_op["x"] == 100 and pill_op["w"] == 250 + 24  # 5 chars * 50 + 2 * 12 padX
    assert pill_op["y"] == 200 + 34 - 6 and pill_op["h"] == 114 and pill_op["r"] == 24

    assert marker_op["fillStyle"] == "#F0B94B" and marker_op["alpha"] == 0.78
    assert marker_op["w"] == 213 and marker_op["r"] == 6  # 3 chars * 71px
    assert marker_op["y"] == 200 + round(142 * 0.58) and marker_op["h"] == round(142 * 0.44)
    assert marker_op["x"] + marker_op["w"] == 100 + res["richWidth"]

    # Shared optical baseline: 100px segments sit at y=234, boosted 142px segment sits at y=200
    assert len(fill_ops) == 3
    assert fill_ops[0]["str"] == "DAY 1" and fill_ops[0]["x"] == 112 and fill_ops[0]["y"] == 234
    assert fill_ops[1]["str"] == " 探秘" and fill_ops[1]["x"] == 374 and fill_ops[1]["y"] == 234
    assert fill_ops[2]["str"] == "10日" and fill_ops[2]["x"] == 524 and fill_ops[2]["y"] == 200
    assert "142px" in fill_ops[2]["font"] and "100px" in fill_ops[0]["font"]
    assert all(o["shadow"] == "transparent" and o["alpha"] == 1 for o in fill_ops)


def test_recommend_multi_zone_text_colors_independent_regions() -> None:
    script = """
import * as fx from './static/canvas-effects.mjs';

// Upper bright sky (y < 600), middle high-variance horizon (600 <= y < 1050), lower dark forest (y >= 1050)
const splitPhotoCtx = {
  getImageData(_x, y, w, h) {
    const arr = new Uint8ClampedArray(w * h * 4);
    for (let row = 0; row < h; row += 1) {
      const absY = y + row;
      for (let col = 0; col < w; col += 1) {
        const idx = row * w + col;
        let rgb = [18, 32, 24];
        if (absY < 600) {
          rgb = [244, 248, 252];
        } else if (absY < 1050) {
          rgb = (row + col) % 2 === 0 ? [250, 250, 250] : [14, 16, 20];
        }
        arr[idx * 4] = rgb[0];
        arr[idx * 4 + 1] = rgb[1];
        arr[idx * 4 + 2] = rgb[2];
        arr[idx * 4 + 3] = 255;
      }
    }
    return { data: arr };
  },
};

const zones = fx.recommendMultiZoneTextColors(splitPhotoCtx, 1200, 1600, {
  top: { x: 100, y: 110, width: 1000, height: 220 },
  middle: { x: 120, y: 700, width: 960, height: 180 },
  bottom: { x: 100, y: 1220, width: 1000, height: 240 },
  license: null,
  hidden: { x: 0, y: 0, width: 0, height: 0 },
});

console.log(JSON.stringify({
  keys: Object.keys(zones),
  zones,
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
    assert res["keys"] == ["top", "middle", "bottom"]
    # Bright sky at top -> dark ink #181C22
    assert res["zones"]["top"]["titleColor"] == "#181C22"
    # Busy horizon in middle -> crisp white with outline anti-clash stroke
    assert res["zones"]["middle"]["titleColor"] == "#FFFFFF"
    assert res["zones"]["middle"]["effect"] == "outline"
    # Dark forest at bottom -> warm ivory #FAF4E4 + champagne gold #F5DFB0 (independent of top!)
    assert res["zones"]["bottom"]["titleColor"] == "#FAF4E4"
    assert res["zones"]["bottom"]["subColor"] == "#F5DFB0"
    assert res["zones"]["bottom"]["effect"] == "strong-shadow"
