// mm; front (x, z), top (x, y), side (y, z); y = 0 is the object's front

const levels = [
  'Warm-up',
  'Views from a picture',
  'Hidden insides',
  'Measuring and dimensions',
  'Real objects',
];

const stepBlock = {
  w: 60, d: 40, h: 40,
  front: { vis: [[0, 0, 60, 0, 60, 40, 0, 40, 0, 0], [0, 20, 60, 20]] },
  top: { vis: [[0, 0, 60, 0, 60, 40, 0, 40, 0, 0], [0, 20, 60, 20]] },
  side: { vis: [[0, 0, 40, 0, 40, 40, 20, 40, 20, 20, 0, 20, 0, 0]] },
};

const chamferBlock = {
  w: 60, d: 40, h: 30,
  front: { vis: [[0, 0, 60, 0, 60, 30, 0, 30, 0, 0], [0, 15, 60, 15]] },
  top: { vis: [[0, 0, 60, 0, 60, 40, 0, 40, 0, 0], [0, 15, 60, 15]] },
  side: { vis: [[0, 0, 40, 0, 40, 30, 15, 30, 0, 15, 0, 0]] },
};

const bushingOutline = '<path d="M60 20H84V50H174V170H84V200H60Z" fill="none" stroke="currentColor" stroke-width="2"/>';
const bushingEndView = `
  <g fill="none" stroke="currentColor">
    <circle cx="320" cy="110" r="90" stroke-width="2"/><circle cx="320" cy="110" r="60" stroke-width="2"/><circle cx="320" cy="110" r="30" stroke-width="2"/>
    <path d="M220 110H420" stroke-width="1" stroke-dasharray="14 3 3 3"/>
    <path d="M320 14V206" stroke-width="1" stroke-dasharray="14 3 3 3"/>
    <path d="M320 4V18M320 202V216" stroke-width="3"/>
    <path d="M320 6H340" stroke-width="1.4" marker-end="url(#ak)"/><path d="M320 214H340" stroke-width="1.4" marker-end="url(#ak)"/>
  </g>
  <g fill="currentColor" font-size="14" font-weight="600"><text x="346" y="12">A</text><text x="346" y="222">A</text></g>`;

const bushingTask = `<svg viewBox="0 0 440 250" role="img" aria-label="A flanged bushing drawn with hidden lines for the bore, next to its end view with cutting plane A–A.">
  ${bushingOutline}
  <path d="M60 80H174M60 140H174" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="5 3"/>
  <path d="M48 110H186" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="14 3 3 3"/>
  ${bushingEndView}
  <g fill="var(--muted)" font-size="13"><text x="60" y="240">Side view, bore hidden</text><text x="250" y="240">End view</text></g>
</svg>`;

const bushingSolution = `<svg viewBox="0 0 440 250" role="img" aria-label="The flanged bushing drawn as full section A–A: the material is hatched, the bore is empty.">
  <path d="M60 20H84V50H174V80H60Z" fill="url(#hA)" stroke="none"/>
  <path d="M60 140H174V170H84V200H60Z" fill="url(#hA)" stroke="none"/>
  ${bushingOutline}
  <path d="M60 80H174M60 140H174" fill="none" stroke="currentColor" stroke-width="2"/>
  <path d="M48 110H186" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="14 3 3 3"/>
  ${bushingEndView}
  <g fill="var(--muted)" font-size="13"><text x="60" y="240">Section A–A</text><text x="250" y="240">End view</text></g>
</svg>`;

const linesWarmup = `<svg viewBox="0 0 600 220" role="img" aria-label="Pairs of dots on grid paper, some already joined by straight freehand lines.">
  <g fill="currentColor">
    ${[[40, 40, 260, 60], [320, 30, 560, 30], [60, 110, 200, 190], [260, 120, 520, 100], [560, 80, 420, 200], [40, 200, 300, 170]]
      .map(([x1, y1, x2, y2]) => `<circle cx="${x1}" cy="${y1}" r="4"/><circle cx="${x2}" cy="${y2}" r="4"/>`).join('')}
  </g>
  <path d="M40 40L260 60M320 30L560 30M60 110L200 190" stroke="currentColor" stroke-width="1.6" fill="none"/>
  <path d="M260 120L520 100" stroke="var(--red)" stroke-width="1.2" stroke-dasharray="3 5" fill="none"/>
  <text x="300" y="140" font-size="13" fill="var(--red)">look at this dot, not at the pencil</text>
</svg>`;

const lineAlphabet = (() => {
  const rows = [
    ['Visible outline', 'stroke-width="3"'],
    ['Hidden edge', 'stroke-width="1.5" stroke-dasharray="8 4"'],
    ['Centre line', 'stroke-width="1.2" stroke-dasharray="22 4 4 4"'],
    ['Construction', 'stroke-width="1" stroke="var(--muted)"'],
    ['Dimension', 'stroke-width="1" stroke="var(--red)" marker-start="url(#ar)" marker-end="url(#ar)"'],
    ['Break line', 'wavy'],
  ];
  const body = rows.map(([label, attributes], index) => {
    const y = 30 + index * 40;
    const line = attributes === 'wavy'
      ? `<path d="M180 ${y}c20 -12 40 12 60 0s40 -12 60 0s40 12 60 0s40 -12 60 0s40 12 60 0s40 -12 60 0" fill="none" stroke="currentColor" stroke-width="1.2"/>`
      : `<path d="M180 ${y}H560" stroke="currentColor" ${attributes}/>`;
    return `<text x="20" y="${y + 5}" font-size="14" fill="currentColor">${label}</text>${line}`;
  }).join('');
  return `<svg viewBox="0 0 600 250" role="img" aria-label="The six line types, one row each.">${body}</svg>`;
})();

const circleWarmup = `<svg viewBox="0 0 600 200" role="img" aria-label="Drawing a circle freehand in three steps: square with side midpoints, eight guide points, finished circle with centre lines.">
  <g fill="none" stroke="currentColor">
    <rect x="40" y="30" width="120" height="120" stroke="var(--muted)"/>
    <path d="M100 24V36M100 144V156M34 90H46M154 90H166" stroke="var(--red)" stroke-width="2"/>
    <rect x="240" y="30" width="120" height="120" stroke="var(--muted)"/>
    <path d="M240 30L360 150M360 30L240 150" stroke="var(--muted)"/>
    <path d="M300 24V36M300 144V156M234 90H246M354 90H366" stroke="var(--red)" stroke-width="2"/>
    <g fill="var(--red)" stroke="none"><circle cx="257.6" cy="47.6" r="3"/><circle cx="342.4" cy="47.6" r="3"/><circle cx="257.6" cy="132.4" r="3"/><circle cx="342.4" cy="132.4" r="3"/></g>
    <rect x="440" y="30" width="120" height="120" stroke="var(--grid)"/>
    <circle cx="500" cy="90" r="60" stroke-width="2"/>
    <path d="M430 90H570M500 20V160" stroke-dasharray="14 3 3 3"/>
  </g>
  <g fill="var(--muted)" font-size="13"><text x="40" y="185">1 Mark the side midpoints</text><text x="240" y="185">2 Add points on the diagonals</text><text x="440" y="185">3 Join, add centre lines</text></g>
</svg>`;

const exercises = [
  {
    id: 1, level: 0, title: 'Straight lines', minutes: 10,
    meta: 'Grid paper · pencil · no ruler',
    task: { kind: 'svg', svg: linesWarmup },
    steps: [
      'Mark 20 pairs of dots anywhere on the page: short and long, horizontal, vertical and diagonal.',
      'Put the pencil on the first dot, look only at the second dot, and draw in one smooth stroke.',
      'Draw each line twice: first a faint pass, then a firm one on top.',
      'Turn the paper so that every stroke moves in your most comfortable direction.',
    ],
    tips: [
      'Move from the elbow and shoulder, not the wrist. Wrist strokes curve.',
      'Your eyes steer the line. Watch the target dot, never the pencil tip.',
      'Speed helps: a slow line wobbles, a confident one is straight.',
    ],
    check: ['Lines end on the dots, within about 1 mm.', 'No visible wobble or hook at the start or end.', 'Long lines are as straight as short ones.'],
  },
  {
    id: 2, level: 0, title: 'The line alphabet', minutes: 10,
    meta: 'Grid paper · pencil, two pressures',
    task: { kind: 'svg', svg: lineAlphabet },
    steps: [
      'Draw each line type as a 10 cm row, three rows each.',
      'Visible lines: press firmly. Every other line: light and thin.',
      'Dashes about 3 mm with 1 mm gaps. Centre lines: about 12 mm long, then a 2 mm dash.',
      'Finish with a dimension line between two short extension lines, arrowheads touching them.',
    ],
    tips: [
      'Contrast is the point: a reader should tell thick from thin at arm’s length.',
      'Keep dash lengths even rather than exact; the grid helps you count.',
    ],
    check: ['Thick and thin are clearly different.', 'Dashes are even along the whole row.', 'Arrowheads are narrow and filled, about 3 mm long.'],
  },
  {
    id: 3, level: 0, title: 'Circles and centre lines', minutes: 10,
    meta: 'Grid paper · pencil · no compass',
    task: { kind: 'svg', svg: circleWarmup },
    steps: [
      'Draw light squares of 20, 30 and 40 mm.',
      'Mark the middle of each side, then a point on each diagonal about 70 % of the way out from the centre.',
      'Join the eight points with short curved strokes, turning the paper as you go.',
      'Add centre lines through each circle, sticking out about 3 mm.',
    ],
    tips: ['Small arcs between points are easier than one sweep.', 'Every hole you ever draw gets centre lines: make the habit now.'],
    check: ['The circle touches all four side midpoints.', 'No flat spots or corners.', 'Centre lines cross in the middle with a long dash, not a gap.'],
  },
  {
    id: 4, level: 1, title: 'Step block', minutes: 20,
    meta: 'Three views · 60 wide, 40 deep, 40 tall · step 20 × 20',
    intro: 'Draw the top, front and right side views on paper, aligned, at 1:1 or on a 5 mm grid. Then compare with the solution.',
    task: { kind: 'iso', model: {
      faces: [
        { p: [[0, 0, 0], [60, 0, 0], [60, 0, 20], [0, 0, 20]], s: 'f' },
        { p: [[0, 0, 20], [60, 0, 20], [60, 20, 20], [0, 20, 20]], s: 't' },
        { p: [[0, 20, 20], [60, 20, 20], [60, 20, 40], [0, 20, 40]], s: 'f' },
        { p: [[0, 20, 40], [60, 20, 40], [60, 40, 40], [0, 40, 40]], s: 't' },
        { p: [[60, 0, 0], [60, 40, 0], [60, 40, 40], [60, 20, 40], [60, 20, 20], [60, 0, 20]], s: 'r' },
      ],
      front: [30, 0, 10],
    } },
    solution: { kind: 'ortho', model: { ...stepBlock, construction: true } },
    steps: [
      'Light bounding rectangles: front 60 × 40, top 60 × 40 above it, side 40 × 40 to its right.',
      'The step first appears as a line in the front view at height 20. Project it across to the side view.',
      'In the side view the step shows its true shape: an L.',
      'Project the step’s depth (20) into the top view with the mitre line.',
      'Darken the outlines.',
    ],
    tips: ['Each line in one view must have a partner in the next. If a line has no partner, one of them is wrong.', 'The side view is where the L-shape lives; the other two only show lines.'],
    check: ['Front and top views are exactly the same width.', 'Front and side views are exactly the same height.', 'The side view is an L, front edge on the left.'],
  },
  {
    id: 5, level: 1, title: 'Plate with a hole', minutes: 20,
    meta: 'Three views · 60 wide, 40 deep, 20 tall · through-hole Ø20 in the middle',
    intro: 'The hole goes all the way through. You only see it from above; in the other views it is hidden.',
    task: { kind: 'iso', model: {
      faces: [
        { p: [[0, 0, 0], [60, 0, 0], [60, 0, 20], [0, 0, 20]], s: 'f' },
        { p: [[60, 0, 0], [60, 40, 0], [60, 40, 20], [60, 0, 20]], s: 'r' },
        { p: [[0, 0, 20], [60, 0, 20], [60, 40, 20], [0, 40, 20]], s: 't' },
      ],
      ellipses: [{ c: [30, 20, 20], r: 10 }],
      front: [30, 0, 8],
    } },
    solution: { kind: 'ortho', model: {
      w: 60, d: 40, h: 20, construction: true,
      front: { vis: [[0, 0, 60, 0, 60, 20, 0, 20, 0, 0]], hid: [[20, 0, 20, 20], [40, 0, 40, 20]], ctr: [[30, -4, 30, 24]] },
      top: { vis: [[0, 0, 60, 0, 60, 40, 0, 40, 0, 0]], circ: [[30, 20, 10]], ctr: [[16, 20, 44, 20], [30, 6, 30, 34]] },
      side: { vis: [[0, 0, 40, 0, 40, 20, 0, 20, 0, 0]], hid: [[10, 0, 10, 20], [30, 0, 30, 20]], ctr: [[20, -4, 20, 24]] },
    } },
    steps: [
      'Bounding rectangles for all three views.',
      'Draw the hole where you see its true shape: the circle in the top view, with centre lines.',
      'Project the circle’s left and right edges down into the front view as dashed lines.',
      'Project its front and back edges round the mitre line into the side view, also dashed.',
      'Centre lines through the hole in every view.',
    ],
    tips: ['Start with the view where a feature is true shape, then project.', 'Hidden lines are dashed and thin; they never replace a visible line.'],
    check: ['Dashes line up exactly with the circle’s edges.', 'Each view has a centre line through the hole.', 'Dashes run the full height of the plate: the hole goes through.'],
  },
  {
    id: 6, level: 1, title: 'Slotted block', minutes: 25,
    meta: 'Three views · 60 wide, 40 deep, 30 tall · slot 20 wide, cut 15 down from the top, front to back',
    intro: 'A slot is cut down from the top, through the whole depth. Think about which view sees the slot’s floor and which one doesn’t.',
    task: { kind: 'iso', model: {
      faces: [
        { p: [[20, 0, 15], [40, 0, 15], [40, 40, 15], [20, 40, 15]], s: 't' },
        { p: [[20, 0, 15], [20, 40, 15], [20, 40, 30], [20, 0, 30]], s: 'r' },
        { p: [[0, 0, 30], [20, 0, 30], [20, 40, 30], [0, 40, 30]], s: 't' },
        { p: [[40, 0, 30], [60, 0, 30], [60, 40, 30], [40, 40, 30]], s: 't' },
        { p: [[0, 0, 0], [60, 0, 0], [60, 0, 30], [40, 0, 30], [40, 0, 15], [20, 0, 15], [20, 0, 30], [0, 0, 30]], s: 'f' },
        { p: [[60, 0, 0], [60, 40, 0], [60, 40, 30], [60, 0, 30]], s: 'r' },
      ],
      front: [30, 0, 8],
    } },
    solution: { kind: 'ortho', model: {
      w: 60, d: 40, h: 30, construction: true,
      front: { vis: [[0, 0, 60, 0, 60, 30, 40, 30, 40, 15, 20, 15, 20, 30, 0, 30, 0, 0]], ctr: [[30, -4, 30, 34]] },
      top: { vis: [[0, 0, 60, 0, 60, 40, 0, 40, 0, 0], [20, 0, 20, 40], [40, 0, 40, 40]], ctr: [[30, -4, 30, 44]] },
      side: { vis: [[0, 0, 40, 0, 40, 30, 0, 30, 0, 0]], hid: [[0, 15, 40, 15]] },
    } },
    steps: [
      'The front view shows the slot’s true shape: a U. Draw it first.',
      'Project the slot walls up into the top view as two lines.',
      'From the right, the right-hand block hides the slot. Its floor appears as one dashed line.',
    ],
    tips: ['Ask for every edge: can I see it from here, or is material in the way?', 'Symmetric part: draw the centre line first and measure out from it.'],
    check: ['Front view is a U.', 'Top view has two lines for the slot walls.', 'Side view has one dashed line at height 15.'],
  },
  {
    id: 7, level: 1, title: 'Find the missing view', minutes: 20,
    meta: 'Given front and top · draw the side view',
    intro: 'No picture this time: only two views. Work out the shape from them and draw the right side view. The solution also shows the object.',
    task: { kind: 'ortho', model: { ...chamferBlock, views: ['top', 'front'] } },
    solution: { kind: 'both', ortho: { ...chamferBlock, construction: true }, iso: {
      faces: [
        { p: [[0, 0, 0], [60, 0, 0], [60, 0, 15], [0, 0, 15]], s: 'f' },
        { p: [[0, 0, 15], [60, 0, 15], [60, 15, 30], [0, 15, 30]], s: 't' },
        { p: [[0, 15, 30], [60, 15, 30], [60, 40, 30], [0, 40, 30]], s: 't' },
        { p: [[60, 0, 0], [60, 40, 0], [60, 40, 30], [60, 15, 30], [60, 0, 15]], s: 'r' },
      ],
      front: [30, 0, 6],
    } },
    steps: [
      'Copy the two views, aligned, and draw the mitre line.',
      'Project every horizontal line of the front view across to the side view area.',
      'Project every line of the top view round the mitre line down into it.',
      'Where projectors cross, you get the corners. Join them.',
    ],
    tips: ['A line in one view can be an edge or a sloped face seen edge-on. The other view decides which.', 'This is the core skill: reading shape from flat views.'],
    check: ['The side view is 40 wide and 30 tall.', 'You found the sloped face: a diagonal from height 15 at the front to 30 at depth 15.'],
  },
  {
    id: 8, level: 2, title: 'Bushing in section', minutes: 25,
    meta: 'Full section · flange Ø60 × 8 · body Ø40 × 30 · bore Ø20 through',
    intro: 'The view with hidden lines is correct but hard to read. Redraw the side view as section A–A: cut along the axis and look at the cut face.',
    task: { kind: 'svg', svg: bushingTask },
    solution: { kind: 'svg', svg: bushingSolution },
    steps: [
      'Copy the outline of the side view.',
      'The bore is now cut open: its edges become visible, continuous lines.',
      'Hatch the solid material on both sides of the bore at 45°, evenly spaced.',
      'Keep the centre line. Label the view "Section A–A" and keep the cutting plane in the end view.',
    ],
    tips: ['One part, one hatch direction, everywhere.', 'Empty space (the bore) is never hatched.', 'No hidden lines in a section.'],
    check: ['Both halves are hatched the same way.', 'The bore is white and its edges are solid lines.', 'There is no line between flange and body inside the hatching: they are one part.'],
  },
  {
    id: 9, level: 2, title: 'A pen, cut open', minutes: 30,
    meta: 'Real object · lengthwise section · calipers',
    intro: 'Take a ballpoint pen apart and draw it as if sawn in half along its length. The solution is one example: your pen will have other parts and sizes.',
    task: { kind: 'sheet', boxes: [[15, 30, 180, 60, 'Outside view'], [15, 110, 180, 60, 'Section A–A'], [15, 190, 110, 70, 'Parts list'], [135, 250, 60, 30, 'Title block']] },
    solution: { kind: 'svg', svg: penSolution },
    steps: [
      'Take it apart and list every part: barrel, refill, spring, cap, button.',
      'Draw the outside view, axis horizontal, with a cutting plane through the axis.',
      'Below it, the section: barrel walls hatched one way, refill another, spring as a zigzag.',
      'Balloons and a parts list. Dimension overall length and the barrel diameter.',
    ],
    tips: ['If the pen is long, draw it shortened with break lines and note the true length.', 'Thin walls may be filled solid instead of hatched.'],
    check: ['Every part from your list appears and has a balloon.', 'Touching parts are hatched differently.', 'Someone could reassemble the pen from your sheet.'],
  },
  {
    id: 10, level: 3, title: 'Calibrate your measuring', minutes: 20,
    meta: 'Ruler · caliper · paper strip · a cord',
    intro: 'Measure the same things in two ways and see how far apart the results are. This tells you how much to trust your numbers.',
    task: null,
    steps: [
      'Close the caliper and check that the zero lines meet; note any offset. Measure a coin’s diameter three times, turning it each time.',
      'Measure the width of a book with the ruler, then with the caliper.',
      'Wrap a paper strip round a mug, mark the overlap, measure it: diameter = length ÷ 3.14. Compare with the caliper.',
      'Wrap a cord ten times round a pencil, measure all ten, divide by ten. Compare with one gentle caliper reading.',
      'Write every result down next to each other.',
    ],
    tips: ['Whole millimetres before the vernier’s 0, then the vernier line that meets a main line. The guide shows how.', 'Readings that differ tell you about the method, not just the object.', 'For soft things, many-turns-divided is far more reliable than one squeeze.'],
    check: ['Repeated caliper readings agree within 0.1 mm.', 'Paper strip and caliper agree within about 1 mm.', 'You know which method you trust for soft objects.'],
  },
  {
    id: 11, level: 3, title: 'Dimension the step block', minutes: 20,
    meta: 'Your drawing from exercise 4 · every size once',
    intro: 'Add all dimensions needed to make the step block, each exactly once, in the view where it shows best.',
    task: { kind: 'ortho', model: stepBlock },
    solution: { kind: 'ortho', model: { ...stepBlock, dims: [
      { v: 'front', p1: [0, 0], p2: [60, 0], dir: 'h', at: -12, t: '60' },
      { v: 'front', p1: [0, 0], p2: [0, 40], dir: 'v', at: -12, t: '40' },
      { v: 'side', p1: [0, 0], p2: [40, 0], dir: 'h', at: -12, t: '40' },
      { v: 'side', p1: [0, 20], p2: [20, 40], dir: 'h', at: 50, t: '20' },
      { v: 'side', p1: [0, 0], p2: [0, 20], dir: 'v', at: -10, t: '20' },
    ] } },
    steps: [
      'Overall sizes first: width, height, depth.',
      'Then the step: its depth and its height, in the view where it’s an L.',
      'Extension lines with a small gap; dimension lines about 10 mm out; numbers above the line.',
      'Count: five numbers make the block. More is too many.',
    ],
    tips: ['If a size can be worked out from others, leave it out.', 'Width belongs in the front or top view, depth in the top or side view.'],
    check: ['Exactly five dimensions.', 'The step is dimensioned in the side view.', 'No dimension line crosses another or the object.'],
  },
  {
    id: 12, level: 4, title: 'A matchbox or charger', minutes: 30,
    meta: 'Real object · three views · overall dimensions',
    task: { kind: 'sheet', boxes: [[15, 25, 110, 50, 'Top'], [15, 95, 110, 70, 'Front'], [140, 95, 55, 70, 'Right side'], [15, 250, 180, 30, 'Title block']] },
    solution: { kind: 'svg', svg: matchboxSolution },
    steps: ['Follow the guide’s routine, all ten steps.', 'Measure overall length, width and height before drawing.', 'Add any features: the drawer, a plug, a cable exit.'],
    tips: ['Leave 2 cm between views for dimensions.', 'Draw the title block first: it makes the sheet feel finished.'],
    check: ['Views aligned and same sizes across.', 'Overall dimensions present.', 'Title block filled in.'],
  },
  {
    id: 13, level: 4, title: 'A mug', minutes: 30,
    meta: 'Real object · two views and a section · Ø, hollow, handle',
    task: { kind: 'sheet', boxes: [[15, 25, 85, 85, 'Top'], [15, 125, 85, 100, 'Front'], [110, 125, 85, 100, 'Section A–A'], [15, 250, 180, 30, 'Title block']] },
    solution: { kind: 'svg', svg: mugSolution },
    steps: ['Box it, main body, cut away the hollow, add the handle.', 'Measure outer Ø, wall thickness at the rim, height and the inside depth.', 'Dimension the diameter with Ø.'],
    tips: ['Wall thickness: caliper on the rim. Inside depth: the caliper’s depth rod.'],
    check: ['Centre line on the axis.', 'Hollow shown dashed or in a section.', 'Ø used for diameters.'],
  },
  {
    id: 14, level: 4, title: 'A 2×4 building brick', minutes: 35,
    meta: 'Real object · views and a section · known sizes',
    task: { kind: 'sheet', boxes: [[15, 25, 130, 70, 'Top, studs'], [15, 110, 130, 50, 'Front'], [15, 175, 130, 50, 'Section A–A'], [155, 110, 40, 50, 'Side'], [15, 250, 180, 30, 'Title block']] },
    solution: { kind: 'svg', svg: brickSolution },
    steps: ['Draw at 2:1 or 4:1; it is small.', 'Top view: eight studs. Draw one, then note "8× Ø4.8".', 'Section through the brick to show the hollow underside and tubes.'],
    tips: ['Check yourself: studs 8 mm apart, brick 9.6 mm tall without studs, stud Ø4.8.'],
    check: ['Your measurements match the known values within 0.1 mm.', 'Repeated features drawn once and noted.', 'Section shows wall thickness.'],
  },
  {
    id: 15, level: 4, title: 'Your paracord bracelet', minutes: 45,
    meta: 'Real object · main view, cross-section, broken-out section, notes',
    intro: 'The worked example from the guide, with your own numbers.',
    task: { kind: 'sheet', boxes: [[10, 30, 190, 45, 'Top view, laid flat, broken-out section'], [120, 100, 80, 60, 'Section A–A 2:1'], [10, 100, 100, 80, 'Parts list and notes'], [10, 250, 190, 30, 'Title block']] },
    solution: { kind: 'svg', svg: braceletSolution },
    steps: [
      'Parts list: cord, core, toothpick, buckle.',
      'Lay it flat, measure overall length and band width, sketch the top view with the weave simplified.',
      'Find where the toothpick starts and ends by feel; mark with tape; measure.',
      'Cross-section A–A where the toothpick is; broken-out section over one end.',
      'Notes: cord length, how to get the toothpick out.',
    ],
    tips: ['Write ≈ in front of numbers found by feel.', 'Write down how to get the toothpick out: that’s the part you’ll forget first.'],
    check: ['Someone else could find and remove the toothpick using only your sheet.', 'Section shows weave, sheath and toothpick as separate layers.'],
  },
  {
    id: 16, level: 4, title: 'A clothes peg', minutes: 35,
    meta: 'Real object · assembly · exploded sketch · parts list',
    task: { kind: 'sheet', boxes: [[15, 25, 180, 50, 'Assembled, front'], [15, 95, 180, 90, 'Exploded sketch with balloons'], [15, 200, 180, 40, 'Parts list'], [15, 250, 180, 30, 'Title block']] },
    solution: { kind: 'svg', svg: pegSolution },
    steps: ['Take it apart. Draw each half and the spring on their own.', 'Sketch them pulled apart along the line they assemble on, with balloons.', 'Parts list: name, material, quantity.'],
    tips: ['An exploded sketch can be freehand and roughly pictorial; it shows order, not sizes.'],
    check: ['Every part has a balloon and a parts-list line.', 'It’s clear how the spring sits.'],
  },
  {
    id: 17, level: 4, title: 'From memory', minutes: 20,
    meta: 'Repeat exercise 12 without looking · then compare',
    task: null,
    steps: ['Put the object away. Draw its three views from memory.', 'Then take it out, measure, and mark every difference in red.'],
    tips: ['What you got wrong is what you didn’t really see. Look for exactly that next time.'],
    check: ['Proportions within about 10 %.', 'No feature forgotten.'],
  },
];
