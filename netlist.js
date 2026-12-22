// ============================================================
//  SINGLE SOURCE OF TRUTH  (v2)
//  Every component placement and every wire lives here.
//  The 3D model, the wiring table, the build guide and the
//  schematic are all generated from this file.
// ============================================================
const NET = [];
const RED = '\u0627\u0644\u0631\u0627\u064a\u0644 \u0627\u0644\u0623\u062d\u0645\u0631 (+5V)';
const BLK = '\u0627\u0644\u0631\u0627\u064a\u0644 \u0627\u0644\u0623\u0633\u0648\u062f (GND)';

function row(g, from, to, c, note, pts) { NET.push({ g: g, from: from, to: to, c: c, note: note, pts: pts }); }
function part(g, name, hole1, note, comp, hole2) {
  const n = hole2 ? note + ' \u2014 \u0627\u0644\u0637\u0631\u0641 \u0627\u0644\u062a\u0627\u0646\u064a \u0641\u064a ' + hole2 : note;
  NET.push({ g: g, from: name, to: hole1, c: 'part', note: n, comp: comp });
}
function loc(board, col, r) {
  const n = { A: 1, B: 2, C: 3, D: 4 }[board];
  return '\u0628\u0648\u0631\u062f ' + n + ' \u00b7 \u0639\u0645\u0648\u062f ' + col + ' \u00b7 \u0635\u0641 ' + r;
}

// ---- fixed layout ----
const C595 = [4, 20, 36, 52];      // 74HC595 start columns, board B
const C125 = [4, 20, 36, 52];      // 74HC125 start columns, board C
const BCOLS = [5, 11, 17, 23, 29, 35, 41, 47];   // push buttons, board A
const BTN = ['CLK1', 'LATCH1', 'CLK2', 'LATCH2', 'CLK3', 'LATCH3', 'CLK4', 'LATCH4'];
// register-LED slots: 8 per row band on board B, 3 columns each, clear of chip pins and caps
const LEDSLOT = [1, 12, 15, 28, 31, 44, 47, 60];
const BUSC = [12, 28, 44, 60];   // bus-LED slots on board C, clear of the 125 pins
const BAND = ['a', 'c'];           // LED row, resistor row for the top band
const BAND2 = ['j', 'h'];          // LED row, resistor row for the bottom band

const R10K = [0x8b4513, 0x111111, 0xd35400, 0xc9a227];   // brown black orange gold
const R1K = [0x8b4513, 0x111111, 0x111111, 0xc9a227];    // brown black black gold
const LEDRED = 0xd8180c;

function pinAt(board, c0, m, n) {
  const col = n <= m ? c0 + n - 1 : c0 + (2 * m - n);
  return P(board, col, n <= m ? 'e' : 'f');
}
function regLedSlot(i, j) {          // register i (0..3), led j (0..3)
  const band = i < 2 ? BAND : BAND2;
  const slot = LEDSLOT[(i % 2) * 4 + j];
  return { c: slot, ledRow: band[0], resRow: band[1] };
}

// ---------------- group names ----------------
const GR = {
  rail: '\u0627\u0644\u0637\u0627\u0642\u0629: \u0627\u0644\u0631\u0627\u064a\u0644\u0627\u062a \u0628\u064a\u0646 \u0627\u0644\u0628\u0648\u0631\u062f\u0627\u062a',
  dip: '\u0645\u0641\u062a\u0627\u062d DIP \u0648\u0627\u0644\u0645\u0642\u0627\u0648\u0645\u0627\u062a 10k',
  btn: '\u0627\u0644\u0623\u0632\u0631\u0627\u0631 \u0627\u0644\u062b\u0645\u0627\u0646\u064a\u0629 \u0648\u0627\u0644\u0645\u0642\u0627\u0648\u0645\u0627\u062a 10k',
  data: '\u0633\u0648\u064a\u062a\u0634 DATA \u0648\u0644\u064a\u062f\u0647',
  bus: '\u0644\u064a\u062f\u0627\u062a \u0627\u0644\u0628\u0627\u0635 \u0648\u0627\u0644\u0645\u0642\u0627\u0648\u0645\u0627\u062a 1k',
  cap: '\u0627\u0644\u0645\u0643\u062b\u0641\u0627\u062a 100nF'
};
const g595 = (i) => '74HC595 #' + i;
const g125 = (i) => '74HC125 #' + i;
const gled = (i) => '\u0644\u064a\u062f\u0627\u062a \u0627\u0644\u0631\u064a\u062c\u0633\u062a\u0631 #' + i;

// ================= 1. power rails between boards =================
function buildRails() {
  row(GR.rail, '\u0628\u0648\u0631\u062f \u0661 \u0627\u0644\u0631\u0627\u064a\u0644 \u0627\u0644\u0623\u062d\u0645\u0631 (+5V)', '\u0628\u0648\u0631\u062f \u0662 \u0627\u0644\u0631\u0627\u064a\u0644 \u0627\u0644\u0623\u062d\u0645\u0631 (+5V)', 'red', '\u062a\u063a\u0630\u064a\u0629 \u0628\u0648\u0631\u062f \u0627\u0644\u0631\u064a\u062c\u0633\u062a\u0631\u0627\u062a', () => arc(PR('A', 3, 'bp'), PR('B', 3, 'bp'), 12));
  row(GR.rail, '\u0628\u0648\u0631\u062f \u0661 \u0627\u0644\u0631\u0627\u064a\u0644 \u0627\u0644\u0623\u0633\u0648\u062f (GND)', '\u0628\u0648\u0631\u062f \u0662 \u0627\u0644\u0631\u0627\u064a\u0644 \u0627\u0644\u0623\u0633\u0648\u062f (GND)', 'black', '\u0623\u0631\u0636\u064a \u0628\u0648\u0631\u062f \u0627\u0644\u0631\u064a\u062c\u0633\u062a\u0631\u0627\u062a', () => arc(PR('A', 3, 'tm'), PR('B', 3, 'tm'), 14));
  row(GR.rail, '\u0628\u0648\u0631\u062f \u0662 \u0627\u0644\u0631\u0627\u064a\u0644 \u0627\u0644\u0623\u062d\u0645\u0631 (+5V)', '\u0628\u0648\u0631\u062f \u0663 \u0627\u0644\u0631\u0627\u064a\u0644 \u0627\u0644\u0623\u062d\u0645\u0631 (+5V)', 'red', '\u062a\u063a\u0630\u064a\u0629 \u0628\u0648\u0631\u062f \u0627\u0644\u0628\u0627\u0641\u0631\u0627\u062a', () => arc(PR('B', 62, 'bp'), PR('C', 1, 'bp'), 12));
  row(GR.rail, '\u0628\u0648\u0631\u062f \u0662 \u0627\u0644\u0631\u0627\u064a\u0644 \u0627\u0644\u0623\u0633\u0648\u062f (GND)', '\u0628\u0648\u0631\u062f \u0663 \u0627\u0644\u0631\u0627\u064a\u0644 \u0627\u0644\u0623\u0633\u0648\u062f (GND)', 'black', '\u0623\u0631\u0636\u064a \u0628\u0648\u0631\u062f \u0627\u0644\u0628\u0627\u0641\u0631\u0627\u062a', () => arc(PR('B', 62, 'tm'), PR('C', 1, 'tm'), 14));
  row(GR.rail, '\u0628\u0648\u0631\u062f \u0663 \u0627\u0644\u0631\u0627\u064a\u0644 \u0627\u0644\u0623\u062d\u0645\u0631 (+5V)', '\u0628\u0648\u0631\u062f \u0664 \u0627\u0644\u0631\u0627\u064a\u0644 \u0627\u0644\u0623\u062d\u0645\u0631 (+5V)', 'red', '\u062a\u063a\u0630\u064a\u0629 \u0628\u0648\u0631\u062f \u0645\u0641\u062a\u0627\u062d DIP', () => arc(PR('C', 61, 'bp'), PR('D', 61, 'bp'), 12));
  row(GR.rail, '\u0628\u0648\u0631\u062f \u0663 \u0627\u0644\u0631\u0627\u064a\u0644 \u0627\u0644\u0623\u0633\u0648\u062f (GND)', '\u0628\u0648\u0631\u062f \u0664 \u0627\u0644\u0631\u0627\u064a\u0644 \u0627\u0644\u0623\u0633\u0648\u062f (GND)', 'black', '\u0623\u0631\u0636\u064a \u0628\u0648\u0631\u062f \u0645\u0641\u062a\u0627\u062d DIP', () => arc(PR('C', 61, 'tm'), PR('D', 61, 'tm'), 14));
}


// every board: tie its own two + rails together and its own two - rails together
function buildRailLinks() {
  const LINK = { A: [1, 2], B: [19, 35], C: [1, 2], D: [1, 2] };
  const N = { A: 1, B: 2, C: 3, D: 4 };
  ['A', 'B', 'C', 'D'].forEach((b) => {
    const c1 = LINK[b][0], c2 = LINK[b][1];
    row(GR.rail, 'بورد ' + N[b] + ' الرايل الأحمر فوق', 'بورد ' + N[b] + ' الرايل الأحمر تحت', 'red',
      'توحيد رايلات الـ 5V في نفس البورد', () => arc(PR(b, c1, 'tp'), PR(b, c1, 'bp'), 10));
    row(GR.rail, 'بورد ' + N[b] + ' الرايل الأسود فوق', 'بورد ' + N[b] + ' الرايل الأسود تحت', 'black',
      'توحيد رايلات الأرضي في نفس البورد', () => arc(PR(b, c2, 'tm'), PR(b, c2, 'bm'), 12));
  });
}

// ================= 2. the four 74HC595 registers =================
function build595(i0, i1) {
  i0 = i0 || 0; i1 = i1 === undefined ? 4 : i1;
  C595.forEach((c0, i) => {
    if (i < i0 || i >= i1) return;
    const G = g595(i + 1), n = i + 1;
    part(G, 'شريحة 74HC595 #' + n + ' (pin 1)', loc('B', c0, 'e'),
      'السنّة ناحية pin 1 (شمال). pin 8 عند عمود ' + (c0 + 7) + ' صف e، و pin 16 عند عمود ' + c0 + ' صف f',
      { kind: 'chip595', board: 'B', c0: c0, pins: 16, label: '74HC595' });
    row(G, '595#' + n + ' pin 16 VCC', RED, 'red', 'تغذية الشريحة', () => arc(pinAt('B', c0, 8, 16), PR('B', c0, 'bp'), 7));
    row(G, '595#' + n + ' pin 10 MR', RED, 'red', 'المسح مثبّت على 1 فمش بيمسح', () => arc(pinAt('B', c0, 8, 10), PR('B', c0 + 6, 'bp'), 7));
    row(G, '595#' + n + ' pin 8 GND', BLK, 'black', 'أرضي الشريحة', () => arc(pinAt('B', c0, 8, 8), PR('B', c0 + 7, 'tm'), 7));
    row(G, '595#' + n + ' pin 13 OE', BLK, 'black', 'الخرج مفعّل دايمًا', () => arc(pinAt('B', c0, 8, 13), PR('B', c0 + 3, 'tm'), 7));
    row(G, 'زرار ' + BTN[i * 2] + ' طرف الإشارة', '595#' + n + ' pin 11 SRCLK', 'green', 'نبضة الساعة بتحرّك البت جوه الريجستر', () => arc(parts.buttons[i * 2].legs.s1, pinAt('B', c0, 8, 11), 9 + (i * 2) * 0.9));
    row(G, 'زرار ' + BTN[i * 2 + 1] + ' طرف الإشارة', '595#' + n + ' pin 12 RCLK', 'orange', 'نبضة القفل بتنقل الريجستر للخرج', () => arc(parts.buttons[i * 2 + 1].legs.s1, pinAt('B', c0, 8, 12), 9 + (i * 2 + 1) * 0.9));
    if (i === 0) {
      row(G, 'سويتش DATA (الطرف الوسط)', '595#1 pin 14 SER', 'yellow', 'خط البيانات الداخل لكل الريجسترات', () => arc(P('A', 57, 'e'), pinAt('B', c0, 8, 14), 13));
    } else {
      row(G, '595#' + i + ' pin 14 SER', '595#' + n + ' pin 14 SER', 'yellow', 'نفس خط الداتا: كل ريجستر بياخد البت لما تدوسي CLK بتاعه', () => arc(pinAt('B', C595[i - 1], 8, 14), pinAt('B', c0, 8, 14), 13 + i * 0.9));
    }
    [15, 1, 2, 3].forEach((p, j) => {
      const ip = [2, 5, 9, 12][j];
      row(G, '595#' + n + ' pin ' + p + ' ' + ['QA', 'QB', 'QC', 'QD'][j],
        '125#' + n + ' pin ' + ip + ' ' + ['1A', '2A', '3A', '4A'][j], 'purple',
        'خرج البت ' + j + ' داخل للبافر', () => route(pinAt('B', c0, 8, p), pinAt('C', c0, 7, ip), 17.2 + (i * 4 + j) * 0.6, 0));
    });
  });
}

// ================= 3. the four 74HC125 buffers =================
function build125(i0, i1) {
  i0 = i0 || 0; i1 = i1 === undefined ? 4 : i1;
  C125.forEach((c0, i) => {
    if (i < i0 || i >= i1) return;
    const G = g125(i + 1), n = i + 1;
    part(G, 'شريحة 74HC125 #' + n + ' (pin 1)', loc('C', c0, 'e'),
      'السنّة ناحية pin 1 (شمال). pin 7 عند عمود ' + (c0 + 6) + ' صف e، و pin 14 عند عمود ' + c0 + ' صف f',
      { kind: 'chip125', board: 'C', c0: c0, pins: 14, label: '74HC125' });
    row(G, '125#' + n + ' pin 14 VCC', RED, 'red', 'تغذية البافر', () => arc(pinAt('C', c0, 7, 14), PR('C', c0, 'bp'), 7));
    row(G, '125#' + n + ' pin 7 GND', BLK, 'black', 'أرضي البافر', () => arc(pinAt('C', c0, 7, 7), PR('C', c0 + 6, 'tm'), 7));
    [3, 6, 8, 11].forEach((p, j) => {
      row(G, '125#' + n + ' pin ' + p + ' ' + ['1Y', '2Y', '3Y', '4Y'][j],
        'خط الباص D' + j + ' (عند مقاومة 1k)', 'purple', 'خرج البافر على خط الباص D' + j, () => route(pinAt('C', c0, 7, p), P('C', BUSC[j] + 3, 'h'), 17.2 + (j * 4 + i) * 0.6, (pinAt('C', c0, 7, p).x + P('C', BUSC[j] + 3, 'h').x) / 2));
    });
    const node = P('C', c0 - 1, 'a');
    [1, 4, 10, 13].forEach((p, k) => {
      row(G, '125#' + n + ' pin ' + p + ' OE', 'نقطة تجميع OE (عمود ' + (c0 - 1) + ' فوق)', 'white', 'أطراف التمكين الأربعة متوصلة مع بعض', () => arc(pinAt('C', c0, 7, p), node, 8 + k * 0.9));
    });
    row(G, 'نقطة تجميع OE بتاعة 125#' + n, 'مفتاح DIP ذراع ' + n + ' (pin ' + n + ')', 'white', 'ذراع DIP بيوصّل OE بالأرضي = البافر شغال', () => arc(node, P('D', 46 + i, 'e'), 15 + i * 0.9));
  });
}

// ================= 4. sixteen register LEDs =================
function buildRegLeds(i0, i1) {
  i0 = i0 || 0; i1 = i1 === undefined ? 4 : i1;
  C595.forEach((c0, i) => {
    if (i < i0 || i >= i1) return;
    const G = gled(i + 1), n = i + 1;
    [15, 1, 2, 3].forEach((p, j) => {
      const s = regLedSlot(i, j);
      const sig = P('B', s.c + 2, s.resRow);      // far leg of the resistor = signal side
      const near = P('B', s.c, s.resRow);         // near leg, same column as the LED anode
      part(G, 'مقاومة 1k (ليد ' + ['QA', 'QB', 'QC', 'QD'][j] + ' بتاع 595#' + n + ')',
        loc('B', s.c, s.resRow), 'بين مخرج الشريحة وليد البت',
        { kind: 'resistor', a: near, b: sig, bands: R1K, note: '1k' },
        loc('B', s.c + 2, s.resRow));
      part(G, 'ليد ' + ['D0', 'D1', 'D2', 'D3'][j] + ' بتاع الريجستر #' + n,
        loc('B', s.c, s.ledRow), 'الطرف الموجب ناحية عمود ' + s.c,
        { kind: 'led', p: V3((P('B', s.c, s.ledRow).x + P('B', s.c + 1, s.ledRow).x) / 2, 0, P('B', s.c, s.ledRow).z), a: P('B', s.c, s.ledRow), b: P('B', s.c + 1, s.ledRow), colour: LEDRED, name: 'REG ' + n + ' bit ' + j },
        loc('B', s.c + 1, s.ledRow));
      row(G, '595#' + n + ' pin ' + p + ' ' + ['QA', 'QB', 'QC', 'QD'][j], 'مقاومة 1k (ليد ' + ['D0', 'D1', 'D2', 'D3'][j] + ' بتاع 595#' + n + ')', 'yellow', 'الإشارة رايحة للمقاومة والليد', () => arc(pinAt('B', c0, 8, p), sig, 11 + j * 0.8));
      row(G, 'ليد ' + ['D0', 'D1', 'D2', 'D3'][j] + ' بتاع الريجستر #' + n + ' (الطرف السالب)', BLK, 'black', 'إرجاع الليد للأرضي', () => arc(P('B', s.c + 1, s.ledRow), PR('B', s.c + 1, 'tm'), 8 + j * 0.6));
    });
  });
}

// ================= 5. DIP switch, pull-ups, buttons, DATA, bus LEDs, capacitors =================
function buildDip() {
  const G = GR.dip;
  part(G, 'مفتاح DIP رباعي (ذراع 1)', loc('D', 46, 'e'), 'ذراع 4 عند عمود 49؛ الأطراف الأرضية في الصف f',
    { kind: 'dip', board: 'D', col: 46, n: 4, a: P('D', 46, 'e'), b: P('D', 46, 'f') }, loc('D', 49, 'f'));
  [0, 1, 2, 3].forEach((i) => {
    part(G, 'مقاومة 10k (رفع OE ' + (i + 1) + ')', loc('D', 46 + i, 'a'), 'بين طرف OE وطرف الـ 5V',
      { kind: 'resistor', a: P('D', 46 + i, 'a'), b: P('D', 42 + i, 'a'), bands: R10K, note: '10k' },
      loc('D', 42 + i, 'a'));
  });
  [0, 1, 2, 3].forEach((i) => {
    row(G, 'مقاومة 10k (طرف فوق عند عمود ' + (42 + i) + ')', RED, 'red', 'رفع OE لـ 5V: البافر مقفول إلا لو الذراع قافل', () => arc(P('D', 42 + i, 'a'), PR('D', 42 + i, 'tp'), 9));
  });
  for (let i = 0; i < 3; i++) {
    row(G, 'DIP pin ' + (8 - i) + ' (الطرف الأرضي)', 'DIP pin ' + (7 - i) + ' (الطرف الأرضي)', 'black', 'أطراف DIP الأرضية متوصلة مع بعض', () => arc(P('D', 46 + i, 'f'), P('D', 47 + i, 'f'), 6));
  }
  row(G, 'DIP pin 5 (الطرف الأرضي)', BLK, 'black', 'الطرف الأرضي للمفتاح للأرضي', () => arc(P('D', 49, 'f'), PR('D', 49, 'bm'), 10));
}

function buildButtons() {
  const G = GR.btn;
  BCOLS.forEach((c, i) => {
    part(G, 'زرار ' + BTN[i], loc('A', c, 'e'), 'رجله الشمال في عمود ' + c + ' صف e، ورجله اليمين في عمود ' + (c + 2) + ' صف f',
      { kind: 'button', board: 'A', col: c, name: BTN[i], a: P('A', c, 'e'), b: P('A', c + 2, 'f') }, loc('A', c + 2, 'f'));
    part(G, 'مقاومة 10k (pull-down ' + BTN[i] + ')', loc('A', c, 'b'), 'من عمود الإشارة لعمود الأرضي',
      { kind: 'resistor', a: P('A', c, 'b'), b: P('A', c + 4, 'b'), bands: R10K, note: '10k' }, loc('A', c + 4, 'b'));
  });
  BCOLS.forEach((c, i) => {
    row(G, BTN[i] + ' طرف 5V', RED, 'red', 'الزرار بيدّي 5V للإشارة', () => arc(P('A', c + 2, 'f'), PR('A', c + 2, 'bp'), 7));
    row(G, 'مقاومة 10k (طرف تحت عند عمود ' + (c + 4) + ')', BLK, 'black', 'pull-down: الإشارة صفر والزرار مفتوح', () => arc(P('A', c + 4, 'b'), PR('A', c + 4, 'tm'), 8));
  });
}

function buildData() {
  const G = GR.data;
  part(G, 'سويتش DATA', loc('A', 56, 'e'), 'الطرف الوسط في عمود 57 هو خط DATA',
    { kind: 'slide', board: 'A', col: 56, a: P('A', 56, 'e'), b: P('A', 57, 'e') }, loc('A', 58, 'e'));
  part(G, 'مقاومة 10k (pull-down DATA)', loc('A', 57, 'd'), 'من خط DATA لعمود الأرضي',
    { kind: 'resistor', a: P('A', 57, 'd'), b: P('A', 61, 'd'), bands: R10K, note: '10k' }, loc('A', 61, 'd'));
  part(G, 'مقاومة 1k (ليد DATA)', loc('A', 57, 'c'), 'بين خط DATA وليد الداتا',
    { kind: 'resistor', a: P('A', 57, 'c'), b: P('A', 60, 'c'), bands: R1K, note: '1k' }, loc('A', 60, 'c'));
  part(G, 'ليد DATA', loc('A', 60, 'a'), 'الطرف الموجب ناحية عمود 60',
    { kind: 'led', p: V3((P('A', 60, 'a').x + P('A', 61, 'a').x) / 2, 0, P('A', 60, 'a').z), a: P('A', 60, 'a'), b: P('A', 61, 'a'), colour: LEDRED, name: 'DATA LED' }, loc('A', 61, 'a'));
  row(G, 'سويتش DATA طرف 5V', RED, 'red', 'مصدر الـ 1 لخط البيانات', () => arc(P('A', 56, 'e'), PR('A', 56, 'tp'), 7));
  row(G, 'مقاومة 10k (طرف تحت عند عمود 61)', BLK, 'black', 'pull-down: الخط صفر لو السويتش على 0', () => arc(P('A', 61, 'd'), PR('A', 61, 'bm'), 10));
  row(G, 'ليد DATA (الطرف السالب)', BLK, 'black', 'الليد بيوري حالة خط البيانات', () => arc(P('A', 61, 'a'), PR('A', 61, 'bm'), 8));
}

function buildBusLeds() {
  const G = GR.bus;
  BUSC.forEach((c, j) => {
    part(G, 'مقاومة 1k (ليد D' + j + ')', loc('C', c, 'h'), 'بين خط الباص D' + j + ' والليد',
      { kind: 'resistor', a: P('C', c, 'h'), b: P('C', c + 3, 'h'), bands: R1K, note: '1k' }, loc('C', c + 3, 'h'));
    part(G, 'ليد D' + j, loc('C', c, 'j'), 'الطرف الموجب ناحية عمود ' + c,
      { kind: 'led', p: V3((P('C', c, 'j').x + P('C', c + 1, 'j').x) / 2, 0, P('C', c, 'j').z), a: P('C', c, 'j'), b: P('C', c + 1, 'j'), colour: LEDRED, name: 'BUS D' + j + ' LED' }, loc('C', c + 1, 'j'));
  });
  BUSC.forEach((c, j) => {
    row(G, 'مقاومة 1k (ليد D' + j + ') طرف قريب', 'ليد D' + j + ' (الطرف الموجب)', 'black', 'نفس العمود متوصل: الليد بينور لما خط D' + j + ' يبقى 1', () => arc(P('C', c, 'h'), P('C', c, 'j'), 6));
    row(G, 'ليد D' + j + ' (الطرف السالب)', BLK, 'black', 'إرجاع الليد للأرضي', () => arc(P('C', c + 1, 'j'), PR('C', c + 1, 'bm'), 8));
  });
}

function buildCaps() {
  const G = GR.cap;
  const plan = [
    { board: 'B', col: 18, chip: '74HC595 #1' }, { board: 'B', col: 34, chip: '74HC595 #2' },
    { board: 'B', col: 50, chip: '74HC595 #3' }, { board: 'B', col: 63, chip: '74HC595 #4' },
    { board: 'C', col: 2, chip: '74HC125 #1' }, { board: 'C', col: 17, chip: '74HC125 #2' },
    { board: 'C', col: 33, chip: '74HC125 #3' }, { board: 'C', col: 49, chip: '74HC125 #4' }
  ];
  plan.forEach((q, i) => {
    const n = 'C' + (i + 1);
    part(G, 'مكثف 100nF (' + n + ' — ' + q.chip + ')', loc(q.board, q.col, 'd'), 'بين 5V والأرضي جنب الشريحة',
      { kind: 'cap', a: P(q.board, q.col, 'd'), b: P(q.board, q.col, 'g') }, loc(q.board, q.col, 'g'));
    row(G, n + ' طرف 5V', RED, 'red', 'تغذية المكثف من 5V', () => arc(P(q.board, q.col, 'd'), PR(q.board, q.col, 'bp'), 6));
    row(G, n + ' طرف الأرضي', BLK, 'black', 'إرجاع المكثف للأرضي', () => arc(P(q.board, q.col, 'g'), PR(q.board, q.col, 'tm'), 7));
  });
}

// ================= driver: rows in build order =================
function buildComponents() {
  buildRails(); buildRailLinks(); buildDip(); buildButtons(); buildData();
  for (let i = 1; i <= 4; i++) {
    build595One(i - 1); build125One(i - 1); buildRegLedsOne(i - 1);
  }
  buildBusLeds(); buildCaps();
}
function generateNetlist() { NET.length = 0; buildComponents(); return NET; }

// per-register versions of the looped builders
function build595One(i) { build595(i, i + 1); }
function build125One(i) { build125(i, i + 1); }
function buildRegLedsOne(i) { buildRegLeds(i, i + 1); }

// ================= electrical audit =================
// union-find over every point that appears as a wire end, a component leg,
// or a breadboard cell (a column strip or a rail), then check the nets.
function auditNetlist() {
  const key = (p) => [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10, Math.round(p.z * 10) / 10].join(',');
  const parent = {};
  const find = (a) => { if (parent[a] === undefined) parent[a] = a; while (parent[a] !== a) { parent[a] = parent[parent[a]]; a = parent[a]; } return a; };
  const uni = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[b] = a; };
  const where = (p) => {          // map a point back to board + hole/rail
    for (const b in BOARDS) {
      const ox = BOARDS[b].x, oz = BOARDS[b].z;
      const col = Math.round((p.x - ox - COL0) / BB.pitch) + 1;
      if (col < 1 || col > BB.cols) continue;
      const dz = p.z - oz;
      for (const r in ROWZ) if (Math.abs(ROWZ[r] - dz) < 0.2) return { b: b, col: col, cell: b + ':' + col + ':' + (ROWZ[r] < 0 ? 'T' : 'B'), row: r };
      for (const r in RAILZ) if (Math.abs(RAILZ[r] - dz) < 0.2) return { b: b, col: col, cell: b + ':rail:' + r, rail: r };
    }
    return null;
  };
  const wires = NET.filter((r) => r.c !== 'part');
  const parts2 = NET.filter((r) => r.c === 'part');
  ['A', 'B', 'C', 'D'].forEach((b) => ['tp', 'tm', 'bp', 'bm'].forEach((r) => find('CELL:' + b + ':rail:' + r)));
  let bridge = null;
  const pol = (r) => (r === 'tp' || r === 'bp') ? '+' : '-';
  const railCross = [];
  NET.filter((r) => r.c !== 'part').forEach((r) => {
    const p = r.pts(); const a = where(p[0]), b2 = where(p[p.length - 1]);
    if (a && b2 && a.rail && b2.rail && pol(a.rail) !== pol(b2.rail)) railCross.push({ g: r.g, from: r.from, to: r.to, a: a.b + '.' + a.rail, b: b2.b + '.' + b2.rail });
  });
  // 1. every wire joins its two ends
  wires.forEach((r) => { const p = r.pts(); uni(key(p[0]), key(p[p.length - 1])); });
  // rail cells join only through cells, so check the rail unions after cell binding below
  // 2. every point on a breadboard joins its cell
  const cellOf = {};
  const all = [];
  wires.forEach((r) => { const p = r.pts(); all.push(p[0], p[p.length - 1]); });
  parts2.forEach((r) => {
    const c = r.comp || {};
    if (c.a) all.push(c.a, c.b);
    if (c.p && !c.a) all.push(c.p);
  });
  let mergeBy = null;
  const eqRail = () => find('CELL:A:rail:bp') === find('CELL:A:rail:tm');
  if (eqRail()) mergeBy = { where: 'wire unions', at: null };
  all.forEach((p) => {
    const w = where(p); if (!w) return;
    cellOf[key(p)] = w; uni(key(p), 'CELL:' + w.cell);
    if (!mergeBy && eqRail()) mergeBy = { where: 'cell bind', cell: w.cell, at: key(p) };
  });
  wires.forEach((r) => { if (bridge) return; const p = r.pts(); const a = where(p[0]), b2 = where(p[p.length - 1]);
    if (a && b2 && a.cell !== b2.cell && find('CELL:A:rail:bp') === find('CELL:A:rail:tm')) bridge = { group: r.g, from: r.from, to: r.to, a: a.cell, b: b2.cell }; });
  // 3. report
  const netOf = (p) => find(key(p));
  const label = (p) => { const w = where(p); return w ? (w.rail ? (w.b + ' ' + w.rail) : (w.b + ' ' + w.col + w.row)) : key(p); };
  // chip pin positions
  const pins = [];
  C595.forEach((c0, i) => { for (let n = 1; n <= 16; n++) pins.push({ id: '595#' + (i + 1) + '.' + n, p: pinAt('B', c0, 8, n) }); });
  C125.forEach((c0, i) => { for (let n = 1; n <= 14; n++) pins.push({ id: '125#' + (i + 1) + '.' + n, p: pinAt('C', c0, 7, n) }); });
  const netPins = {};
  pins.forEach((q) => { const n = netOf(q.p); (netPins[n] = netPins[n] || []).push(q.id); });
  const shorts = [];
  for (const n in netPins) {
    const ps = netPins[n];
    const plus = ps.some((id) => id.startsWith('595#') && /\.(16|10)$/.test(id)) || ps.some((id) => id.startsWith('125#') && /\.14$/.test(id));
    const minus = ps.some((id) => id.startsWith('595#') && /\.(8|13)$/.test(id)) || ps.some((id) => id.startsWith('125#') && /\.7$/.test(id));
    if (plus && minus) shorts.push({ kind: 'VCC-GND short', pins: ps });
    const outs = ps.filter((id) => /^595#\d+\.(15|1|2|3)$/.test(id));
    if (outs.length > 1) shorts.push({ kind: 'two 595 outputs on one net', pins: ps });
  }
  // every 595 output must reach exactly one 125 input, and its register LED resistor
  const reach = [];
  C595.forEach((c0, i) => {
    [15, 1, 2, 3].forEach((p, j) => {
      const n = netOf(pinAt('B', c0, 8, p));
      const ps = (netPins[n] || []).filter((id) => id !== '595#' + (i + 1) + '.' + p);
      reach.push({ out: '595#' + (i + 1) + '.' + p, alsoOn: ps });
    });
  });
  // component legs that sit on a net with nothing else
  const legNets = {};
  parts2.forEach((r) => {
    const c = r.comp || {};
    if (c.a) { [c.a, c.b].forEach((p) => { const n = netOf(p); (legNets[n] = legNets[n] || []).push(r.from + ' @' + label(p)); }); }
    else if (c.p) { const n = netOf(c.p); (legNets[n] = legNets[n] || []).push(r.from + ' @' + label(c.p)); }
  });
  const dangling = [];
  for (const n in legNets) {
    const same = all.filter((p) => netOf(p) === n).length;
    const hasPin = pins.some((q) => netOf(q.p) === n);
    if (!hasPin && legNets[n].length < 2) dangling.push(legNets[n]);
  }
  // rail health: every rail on every board must reach the main + or - entry
  const plusEntry = find('CELL:A:rail:bp'), minusEntry = find('CELL:A:rail:tm');
  const rails = [];
  ['A', 'B', 'C', 'D'].forEach((b) => ['tp', 'tm', 'bp', 'bm'].forEach((r) => {
    const n = find('CELL:' + b + ':rail:' + r);
    rails.push(b + '.' + r + '=' + (n === plusEntry ? 'plus' : n === minusEntry ? 'minus' : 'FLOATING'));
  }));
  const cellsPlus = Object.keys(parent).filter((k) => k.indexOf('CELL:') === 0 && find(k) === plusEntry);
  const cellsMinus = Object.keys(parent).filter((k) => k.indexOf('CELL:') === 0 && find(k) === minusEntry);

  // named nets, so the report can be checked pin by pin
  const members = (n) => {
    const out = [];
    pins.forEach((q) => { if (netOf(q.p) === n) out.push(q.id); });
    parts2.forEach((r) => {
      const c = r.comp || {};
      const legs = c.a ? [c.a, c.b] : (c.p ? [c.p] : []);
      if (legs.some((q) => netOf(q) === n)) out.push(r.from);
    });
    return out.sort();
  };
  const signals = {};
  signals.DATA = members(netOf(pinAt('B', C595[0], 8, 14)));
  for (let i = 1; i <= 4; i++) {
    signals['CLK' + i] = members(netOf(pinAt('B', C595[i - 1], 8, 11)));
    signals['LATCH' + i] = members(netOf(pinAt('B', C595[i - 1], 8, 12)));
    [15, 1, 2, 3].forEach((p2, j) => { signals['Q' + i + '.' + j] = members(netOf(pinAt('B', C595[i - 1], 8, p2))); });
    signals['OE' + i] = members(netOf(pinAt('C', C125[i - 1], 7, 1)));
  }
  [3, 6, 8, 11].forEach((p2, j) => { signals['BUS' + j] = members(netOf(pinAt('C', C125[0], 7, p2))); });
  signals.VCC = members(plusEntry);
  signals.GND = members(minusEntry);
  return { rows: NET.length, wires: wires.length, parts: parts2.length, signals: signals, shorts: shorts, dangling: dangling, reach: reach, pinCount: pins.length, rails: rails, cellsPlus: cellsPlus.length, cellsMinus: cellsMinus.length, samplePlus: cellsPlus.slice(0, 8), sampleMinus: cellsMinus.slice(0, 8), bridge: bridge, railCross: railCross, mergeBy: mergeBy };
}
