// Example sheets for the real-object exercises. Coordinates are SVG units unless a comment says mm.

const drawingSheet = ({ label, height = 450, body }) =>
  `<div class="scroll"><svg viewBox="0 0 760 ${height}" class="wide" role="img" aria-label="${label}">${body}</svg></div>`;

const titleBlock = ({ name, scale, top, note }) => `
  <g fill="none" stroke="currentColor">
    <rect x="400" y="${top}" width="330" height="60" stroke-width="2"/>
    <path d="M530 ${top}v60M590 ${top}v60M650 ${top}v60" stroke-width="1"/>
    <circle cx="672" cy="${top + 30}" r="12" stroke-width="1.2"/><circle cx="672" cy="${top + 30}" r="6" stroke-width="1.2"/>
    <path d="M692 ${top + 24}l24 -6v24l-24 -6Z" stroke-width="1.2"/>
  </g>
  <g fill="currentColor" font-size="13">
    <text x="410" y="${top + 36}" font-size="16" font-weight="600">${name}</text>
    <text x="540" y="${top + 22}" fill="var(--muted)">Units</text><text x="540" y="${top + 46}">mm</text>
    <text x="600" y="${top + 22}" fill="var(--muted)">Scale</text><text x="600" y="${top + 46}">${scale}</text>
    <text x="400" y="${top + 80}" fill="var(--muted)">${note}</text>
  </g>`;

const partsList = (top, parts) => `<g fill="currentColor" font-size="13"><text x="30" y="${top}" font-weight="600">Parts</text>
  ${parts.map(([name, description], index) => `<text x="30" y="${top + 24 + index * 22}"><tspan font-weight="600">${index + 1}</tspan><tspan x="50" font-weight="600">${name}</tspan><tspan x="110">${description}</tspan></text>`).join('')}</g>`;

const caption = (x, y, text) => `<text x="${x}" y="${y}" font-size="13" fill="var(--muted)">${text}</text>`;

const redText = (x, y, text, anchor = 'middle') =>
  `<text x="${x}" y="${y}" font-size="14" font-weight="500" text-anchor="${anchor}" fill="var(--red)">${text}</text>`;

const redLine = (path, arrows = '') => `<path d="${path}" fill="none" stroke="var(--red)" stroke-width="1" ${arrows}/>`;
const arrowEnd = 'marker-end="url(#ar)"';
const arrowBoth = `marker-start="url(#ar)" ${arrowEnd}`;

// Extension lines leave a 3-unit gap at the object and run 5 past the dimension line.
const extensionLine = (from, to) => [from + Math.sign(to - from) * 3, to + Math.sign(to - from) * 5];

const horizontalDimension = ({ from: [startX, startY], to: [endX, endY], at, text }) => {
  const [startNear, startFar] = extensionLine(startY, at);
  const [endNear, endFar] = extensionLine(endY, at);
  const extensions = redLine(`M${startX} ${startNear}V${startFar}M${endX} ${endNear}V${endFar}`);
  if (endX - startX >= 30) return `${extensions}${redLine(`M${startX} ${at}H${endX}`, arrowBoth)}${redText((startX + endX) / 2, at - 5, text)}`;
  return `${extensions}${redLine(`M${startX - 20} ${at}H${startX}`, arrowEnd)}${redLine(`M${endX + 20} ${at}H${endX}`, arrowEnd)}${redText(endX + 25, at + 5, text, 'start')}`;
};

const verticalDimension = ({ from: [topX, topY], to: [bottomX, bottomY], at, text }) => {
  const [topNear, topFar] = extensionLine(topX, at);
  const [bottomNear, bottomFar] = extensionLine(bottomX, at);
  const extensions = redLine(`M${topNear} ${topY}H${topFar}M${bottomNear} ${bottomY}H${bottomFar}`);
  if (bottomY - topY >= 30) return `${extensions}${redLine(`M${at} ${topY}V${bottomY}`, arrowBoth)}
    <text transform="translate(${at - 5} ${(topY + bottomY) / 2}) rotate(-90)" font-size="14" font-weight="500" text-anchor="middle" fill="var(--red)">${text}</text>`;
  return `${extensions}${redLine(`M${at} ${topY - 20}V${topY}`, arrowEnd)}${redLine(`M${at} ${bottomY + 20}V${bottomY}`, arrowEnd)}${redText(at, topY - 25, text)}`;
};

const balloon = (number, [centreX, centreY], [targetX, targetY]) => {
  const distance = Math.hypot(targetX - centreX, targetY - centreY);
  const edgeX = centreX + ((targetX - centreX) / distance) * 11;
  const edgeY = centreY + ((targetY - centreY) / distance) * 11;
  return `<g stroke="currentColor"><path d="M${edgeX} ${edgeY}L${targetX} ${targetY}"/><circle cx="${centreX}" cy="${centreY}" r="11" fill="var(--bg)"/></g>
    <circle cx="${targetX}" cy="${targetY}" r="2.5" fill="currentColor"/>
    <text x="${centreX}" y="${centreY + 5}" text-anchor="middle" font-size="14" font-weight="600" fill="currentColor">${number}</text>`;
};

const centreLines = path => `<path d="${path}" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="14 3 3 3"/>`;

// A horizontal cutting plane A–A, looking up the sheet.
const cuttingPlane = (startX, endX, y) => `${centreLines(`M${startX} ${y}H${endX}`)}
  <g fill="none" stroke="currentColor">
    <path d="M${startX - 10} ${y}h16M${endX - 6} ${y}h16" stroke-width="3"/>
    <path d="M${startX - 8} ${y}v-22" stroke-width="1.4" marker-end="url(#ak)"/><path d="M${endX + 8} ${y}v-22" stroke-width="1.4" marker-end="url(#ak)"/>
  </g>
  <g fill="currentColor" font-size="14" font-weight="600" text-anchor="middle"><text x="${startX - 8}" y="${y - 30}">A</text><text x="${endX + 8}" y="${y - 30}">A</text></g>`;

const penSolution = (() => {
  const scale = 4.5;
  const left = 70;
  // [mm from the nose, mm from the axis]; `side` mirrors a wall to the other half
  const outline = (axisY, points, side = 1) =>
    `M${points.map(([along, across]) => `${left + along * scale} ${axisY - side * across * scale}`).join('L')}`;
  const revolved = (axisY, points) =>
    `${outline(axisY, [...points, ...points.toReversed().map(([along, across]) => [along, -across])])}Z`;
  const edges = (axisY, list) => list.map(([along, across]) => outline(axisY, [[along, across], [along, -across]])).join('');

  const outsideY = 98;
  const sectionY = 222;
  const barrelWall = [[0, 1.4], [0, 2.2], [20, 6], [72, 6], [72, 4.8], [80, 4.8], [80, 3.6], [34, 3.6], [34, 2.6], [10, 2.6], [10, 1.4]];
  const capWall = [[72, 4.8], [72, 6], [128, 6], [128, 2.4], [125, 2.4], [125, 3.6], [80, 3.6], [80, 4.8]];
  const refill = [[1.5, 0.3], [4, 0.8], [30, 0.8], [30, 2], [121, 2]];
  const button = [[121, 3], [125, 3], [125, 2.4], [140, 2.4]];
  const spring = Array.from({ length: 11 }, (_, index) => [10 + index * 2, index % 2 === 0 ? -2.2 : 2.2]);
  const walls = points => `${outline(sectionY, points)}Z${outline(sectionY, points, -1)}Z`;
  const cutPart = (path, pattern) =>
    `<path d="${path}" fill="var(--bg)" stroke="none"/><path d="${path}" fill="url(#${pattern})" stroke-width="1.6" stroke-linejoin="round"/>`;

  const balloons = [[4, 16, 2.2], [1, 50, 4.8], [3, 64, 0.9], [2, 102, 4.8], [5, 134, 0.9]].map(([number, along, across]) => {
    const x = left + along * scale;
    return balloon(number, [x + 8, 160], [x, sectionY - across * scale]);
  }).join('');

  return drawingSheet({
    label: 'Example sheet for a click pen: outside view with cutting plane A–A along the axis, lengthwise section with five numbered parts, parts list and title block.',
    body: `
    <defs>
      <pattern id="hCap" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><path d="M3 0V6" stroke="currentColor" stroke-width=".8"/></pattern>
      <pattern id="hButton" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M1.5 0V3" stroke="currentColor" stroke-width=".7"/></pattern>
    </defs>
    <g fill="none" stroke="currentColor">
      <path d="${revolved(outsideY, [[0, 2.2], [20, 6], [128, 6], [128, 2.4], [140, 2.4]])}" stroke-width="2" stroke-linejoin="round"/>
      <path d="${edges(outsideY, [[20, 6], [72, 6], [128, 2.4]])}" stroke-width="2"/>
      <path d="${edges(sectionY, [[0, 1.4], [10, 2.6], [34, 3.6]])}" stroke-width="1.6"/>
      <path d="${outline(sectionY, spring)}" stroke-width="1.4" stroke-linejoin="round"/>
      ${cutPart(walls(barrelWall), 'hA')}
      ${cutPart(walls(capWall), 'hCap')}
      ${cutPart(revolved(sectionY, refill), 'hB')}
      ${cutPart(revolved(sectionY, button), 'hButton')}
    </g>
    ${cuttingPlane(46, 724, outsideY)}
    ${centreLines(`M56 ${sectionY}H714`)}
    ${balloons}
    ${horizontalDimension({ from: [70, 88], to: [700, 87], at: 40, text: '140' })}
    ${verticalDimension({ from: [160, 195], to: [160, 249], at: 44, text: 'Ø12' })}
    ${caption(46, 142, 'Outside view')}${caption(70, 274, 'Section A–A, point retracted')}
    ${partsList(308, [
      ['Barrel', 'plastic, with nose'],
      ['Cap', 'plastic, pushed onto the barrel'],
      ['Refill', 'bought-in, drawn as one part'],
      ['Spring', 'steel, simplified as a zigzag'],
      ['Button', 'plastic, click mechanism left out'],
    ])}
    ${titleBlock({ name: 'Click pen', scale: '1:1', top: 362, note: 'Example numbers: measure your own pen.' })}`,
  });
})();

// 4 units per mm; the drawer is pulled out 15 mm to the right
const matchboxSolution = drawingSheet({
  label: 'Example sheet for a matchbox with its drawer partly open: aligned top, front and right side views with overall dimensions and a title block.',
  height: 480,
  body: `
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
      <path d="M80 40H292V184H80Z"/><path d="M292 44H352V180H292"/><path d="M292 48H348V176H292"/>
      <path d="M80 244H292V308H80Z"/><path d="M292 248H352V304H292"/><path d="M80 252H292M80 300H292"/>
      <path d="M430 244H574V308H430Z"/><path d="M434 248H570V304H434Z"/>
      <path d="M292 300H348V248" stroke-width="1.3" stroke-dasharray="5 3"/>
    </g>
    <path d="M190 276L225 214H236" fill="none" stroke="currentColor"/><circle cx="190" cy="276" r="2.5" fill="currentColor"/>
    <text x="241" y="218" font-size="13" fill="currentColor">striking strip</text>
    ${horizontalDimension({ from: [80, 308], to: [292, 308], at: 342, text: '53' })}
    ${verticalDimension({ from: [80, 244], to: [80, 308], at: 50, text: '16' })}
    ${horizontalDimension({ from: [430, 308], to: [574, 308], at: 342, text: '36' })}
    ${caption(80, 30, 'Top')}${caption(80, 368, 'Front')}${caption(430, 368, 'Right side')}
    <g fill="currentColor" font-size="13">
      <text x="430" y="60" font-weight="600">Notes</text>
      <text x="430" y="84">Sleeve and drawer: card, drawn 1 thick.</text>
      <text x="430" y="106">Drawer length 53, shown pulled out.</text>
      <text x="430" y="128">Hidden edges inside the sleeve left out.</text>
    </g>
    ${titleBlock({ name: 'Matchbox', scale: '2:1', top: 392, note: 'Example numbers: measure your own object.' })}`,
});

// 2 units per mm; Ø80 × 95 body, 4 wall, 5 floor
const mugSolution = (() => {
  const handleHole = axisX => `M${axisX + 80} 386H${axisX + 100}A22 22 0 0 0 ${axisX + 122} 364V316A22 22 0 0 0 ${axisX + 100} 294H${axisX + 80}Z`;
  const handleEdge = axisX => `H${axisX + 100}A40 40 0 0 0 ${axisX + 140} 364V316A40 40 0 0 0 ${axisX + 100} 276H${axisX + 80}`;
  const front = 160;
  const section = 500;
  const cut = `M${section - 80} 250V440H${section + 80}V404${handleEdge(section)}V250H${section + 72}V430H${section - 72}V250Z${handleHole(section)}`;
  return drawingSheet({
    label: 'Example sheet for a mug: top view with cutting plane A–A, front view with the hollow dashed, and section A–A with wall thickness and inside depth.',
    height: 610,
    body: `
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
      <circle cx="${front}" cy="110" r="80"/><circle cx="${front}" cy="110" r="72"/>
      <path d="M${front + 79} 98H${front + 140}V122H${front + 79}"/>
      <path d="M${front - 80} 250H${front + 80}V440H${front - 80}Z"/><path d="M${front + 80} 404${handleEdge(front)}"/><path d="${handleHole(front)}"/>
      <path d="M${front - 72} 250V430H${front + 72}V250M${front + 122} 98V122" stroke-width="1.3" stroke-dasharray="5 3"/>
      <path d="${cut}" fill="url(#hA)" fill-rule="evenodd"/><path d="M${section - 72} 250H${section + 72}"/>
    </g>
    ${centreLines(`M${front} 20V200M${front} 238V452M${section} 238V452`)}
    ${cuttingPlane(62, 318, 110)}
    ${verticalDimension({ from: [80, 250], to: [80, 440], at: 46, text: '95' })}
    ${horizontalDimension({ from: [80, 440], to: [240, 440], at: 474, text: 'Ø80' })}
    ${horizontalDimension({ from: [420, 250], to: [428, 250], at: 226, text: '4' })}
    ${redLine('M464 250V430', arrowBoth)}
    <text transform="translate(459 340) rotate(-90)" font-size="14" font-weight="500" text-anchor="middle" fill="var(--red)">90</text>
    ${horizontalDimension({ from: [580, 440], to: [640, 364], at: 474, text: '30' })}
    ${verticalDimension({ from: [600, 276], to: [600, 404], at: 676, text: '64' })}
    ${caption(80, 500, 'Front, hollow dashed')}${caption(420, 500, 'Section A–A')}${caption(250, 40, 'Top')}
    <g fill="currentColor" font-size="13">
      <text x="420" y="60" font-weight="600">Notes</text>
      <text x="420" y="84">Handle 12 wide, 9 thick, outer bends R20.</text>
      <text x="420" y="106">Inside depth measured with the depth rod.</text>
      <text x="420" y="128">Floor thickness follows: 95 − 90 = 5.</text>
    </g>
    <text x="30" y="548" font-size="13" fill="currentColor">Material: glazed ceramic</text>
    ${titleBlock({ name: 'Mug', scale: '1:2', top: 522, note: 'Example numbers: measure your own mug.' })}`,
  });
})();

const brickSolution = (() => {
  const scale = 8;
  const left = 90;
  const sideLeft = 440;
  const across = position => left + position * scale;
  const studColumns = [3.9, 11.9, 19.9, 27.9];
  const studRows = [3.9, 11.9];
  const tubes = [23.9, 15.9, 7.9];
  const topY = 60;
  const frontBase = 330;
  const sectionBase = 496;
  const up = (base, height) => base - height * scale;
  const studs = (originX, base, centres) => centres.map(centre =>
    `M${originX + (centre - 2.4) * scale} ${up(base, 9.6)}V${up(base, 11.4)}h${4.8 * scale}V${up(base, 9.6)}`).join('');
  const tubeWalls = tubes.flatMap(centre => [[centre + 3.25, 8.6], [centre + 3.25, 0], [centre + 2.4, 0], [centre + 2.4, 8.6],
    [centre - 2.4, 8.6], [centre - 2.4, 0], [centre - 3.25, 0], [centre - 3.25, 8.6]]);
  const cut = [[0, 0], [0, 9.6], [31.8, 9.6], [31.8, 0], [30.3, 0], [30.3, 8.6], ...tubeWalls, [1.5, 8.6], [1.5, 0]];
  const topCircles = studRows.flatMap(row => studColumns.map(column =>
    `<circle cx="${across(column)}" cy="${topY + row * scale}" r="${2.4 * scale}"/>`)).join('');
  const topCentres = [
    ...studColumns.map(column => `M${across(column)} ${topY + 4}V${topY + 122}`),
    ...studRows.map(row => `M${across(0) + 4} ${topY + row * scale}H${across(31.8) - 4}`),
  ].join('');
  const tubeAxes = tubes.map(centre => `M${across(centre)} ${up(sectionBase, 8.6) + 3}V${sectionBase + 8}`).join('');
  const right = across(31.8);
  const bodyTop = up(frontBase, 9.6);
  return drawingSheet({
    label: 'Example sheet for a 2×4 building brick: top view with eight studs, front and right side views, and section A–A through the three tubes underneath.',
    height: 620,
    body: `
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
      <rect x="${left}" y="${topY}" width="${31.8 * scale}" height="${15.8 * scale}"/>${topCircles}
      <rect x="${left}" y="${bodyTop}" width="${31.8 * scale}" height="${9.6 * scale}"/><path d="${studs(left, frontBase, studColumns)}"/>
      <rect x="${sideLeft}" y="${bodyTop}" width="${15.8 * scale}" height="${9.6 * scale}"/><path d="${studs(sideLeft, frontBase, studRows)}"/>
      <path d="${studs(left, sectionBase, studColumns)}M${left} ${sectionBase}H${right}"/>
      <path d="M${cut.map(([along, height]) => `${across(along)} ${up(sectionBase, height)}`).join('L')}Z" fill="url(#hA)" stroke-width="1.6"/>
    </g>
    ${centreLines(topCentres + tubeAxes)}
    ${cuttingPlane(66, right + 24, topY + 7.9 * scale)}
    ${horizontalDimension({ from: [across(3.9), topY], to: [across(11.9), topY], at: 34, text: '8' })}
    ${redLine(`M${right + 45} 40H${right + 30}L${across(27.9) + 15} ${topY + 3.9 * scale - 12}`, arrowEnd)}${redText(right + 50, 45, '8× Ø4.8', 'start')}
    ${verticalDimension({ from: [left, bodyTop], to: [left, frontBase], at: 56, text: '9.6' })}
    ${horizontalDimension({ from: [left, frontBase], to: [right, frontBase], at: 360, text: '31.8' })}
    ${horizontalDimension({ from: [sideLeft, frontBase], to: [sideLeft + 15.8 * scale, frontBase], at: 360, text: '15.8' })}
    ${verticalDimension({ from: [across(30.3), up(frontBase, 11.4)], to: [right, bodyTop], at: right + 26, text: '1.8' })}
    ${horizontalDimension({ from: [left, sectionBase], to: [across(1.5), sectionBase], at: 524, text: '1.5' })}
    ${verticalDimension({ from: [right, up(sectionBase, 9.6)], to: [right, up(sectionBase, 8.6)], at: right + 26, text: '1' })}
    ${caption(left, 206, 'Top')}${caption(left, 382, 'Front')}${caption(sideLeft, 382, 'Right side')}${caption(left, 556, 'Section A–A')}
    <g fill="currentColor" font-size="13">
      <text x="440" y="100" font-weight="600">Notes</text>
      <text x="440" y="124">Studs 8 apart in both directions, centred.</text>
      <text x="440" y="146">Three tubes underneath: outside Ø6.5,</text>
      <text x="440" y="168">inside Ø4.8, on the centre line, 8 apart.</text>
      <text x="440" y="440">Material: ABS plastic</text>
    </g>
    ${titleBlock({ name: '2×4 brick', scale: '2:1', top: 530, note: 'Walls differ between versions: measure yours.' })}`,
  });
})();

// Same sheet as the worked example at the top of index.html.
const braceletSolution = drawingSheet({
  label: 'Example sheet for a paracord bracelet: top view laid flat with a broken-out section, cross-section A–A at 2:1, parts list and title block.',
  body: `
   <g fill="none" stroke="currentColor">
    <!-- buckles -->
    <rect x="30" y="68" width="65" height="74" rx="10" fill="var(--f2)" stroke-width="2"/>
    <rect x="42" y="82" width="20" height="46" rx="4" stroke-width="1"/>
    <rect x="665" y="68" width="40" height="74" rx="8" fill="var(--f2)" stroke-width="2"/>
    <path d="M705 78L728 88L728 96L705 98M705 112L728 114L728 122L705 132" fill="var(--f2)" stroke-width="2"/>
    <!-- band with simplified weave -->
    <rect x="95" y="75" width="570" height="60" fill="url(#weave)" stroke="none"/>
    <!-- hidden toothpick -->
    <path d="M160 101.5H290M160 108.5H290M160 101.5V108.5" stroke-width="1.4" stroke-dasharray="5 3"/>
    <!-- broken-out section -->
    <path d="M282 75C274 88 290 96 281 105S287 124 280 135L420 135C428 124 412 114 421 105S414 86 422 75Z" fill="var(--bg)" stroke="none"/>
    <g clip-path="url(#brk)" stroke="none">
     <rect x="270" y="75" width="160" height="22" fill="url(#hA)"/>
     <rect x="270" y="113" width="160" height="22" fill="url(#hA)"/>
     <rect x="270" y="97" width="160" height="4" fill="currentColor"/>
     <rect x="270" y="109" width="160" height="4" fill="currentColor"/>
     <rect x="270" y="101.5" width="65" height="7" fill="url(#hB)"/>
    </g>
    <path d="M335 101.5V108.5" stroke-width="1.2"/>
    <path d="M282 75C274 88 290 96 281 105S287 124 280 135M420 135C428 124 412 114 421 105S414 86 422 75" stroke-width="1"/>
    <rect x="95" y="75" width="570" height="60" stroke-width="2"/>
    <!-- cutting plane A-A -->
    <path d="M220 60V150" stroke-width="1" stroke-dasharray="14 3 3 3"/>
    <path d="M220 50V64M220 146V160" stroke-width="3"/>
    <path d="M220 52H240" stroke-width="1.4" marker-end="url(#ak)"/><path d="M220 158H240" stroke-width="1.4" marker-end="url(#ak)"/>
    <!-- balloons -->
    <g stroke-width="1">
     <path d="M62 51V74M300 51L305 104M360 51L372 99M560 51L552 88"/>
     <circle cx="62" cy="40" r="11" fill="var(--bg)"/><circle cx="300" cy="40" r="11" fill="var(--bg)"/>
     <circle cx="360" cy="40" r="11" fill="var(--bg)"/><circle cx="560" cy="40" r="11" fill="var(--bg)"/>
    </g>
    <g fill="currentColor" stroke="none"><circle cx="62" cy="74" r="2.5"/><circle cx="305" cy="104" r="2.5"/><circle cx="372" cy="99" r="2.5"/><circle cx="552" cy="88" r="2.5"/></g>
    <!-- section A-A, 2:1 -->
    <rect x="530" y="270" width="119" height="54" rx="24" fill="url(#hA)" stroke-width="2"/>
    <circle cx="589.5" cy="297" r="10.8" fill="currentColor" stroke="none"/>
    <circle cx="589.5" cy="297" r="7" fill="var(--bg)" stroke="none"/>
    <circle cx="589.5" cy="297" r="5.6" fill="url(#hB)" stroke-width="1"/>
    <path d="M596 289L625 252H660M585 299L520 250H470" stroke-width="1"/>
    <!-- title block -->
    <rect x="30" y="362" width="430" height="60" stroke-width="2"/>
    <path d="M230 362V422M300 362V422M380 362V422" stroke-width="1"/>
    <circle cx="402" cy="392" r="12" stroke-width="1.2"/><circle cx="402" cy="392" r="6" stroke-width="1.2"/>
    <path d="M422 386L446 380V404L422 398Z" stroke-width="1.2"/>
   </g>
   <!-- dimensions -->
   <g stroke="var(--red)" stroke-width="1" fill="none">
    <path d="M30 146V180M728 136V180"/>
    <path d="M30 174H728" marker-start="url(#ar)" marker-end="url(#ar)"/>
    <path d="M530 328V358M649 328V358M653 270H688M653 324H688"/>
    <path d="M530 352H649" marker-start="url(#ar)" marker-end="url(#ar)"/><path d="M682 270V324" marker-start="url(#ar)" marker-end="url(#ar)"/>
   </g>
   <g fill="var(--red)" font-size="14" text-anchor="middle" font-weight="500">
    <text x="379" y="168">≈ 230</text>
    <text x="589.5" y="346">22</text>
    <text transform="translate(676 297) rotate(-90)">10</text>
    <text x="662" y="248" text-anchor="start">Ø4</text>
    <text x="466" y="246" text-anchor="end">Ø2</text>
   </g>
   <g fill="currentColor" font-size="14" text-anchor="middle" font-weight="600">
    <text x="62" y="45">4</text><text x="300" y="45">3</text><text x="360" y="45">2</text><text x="560" y="45">1</text>
    <text x="248" y="57" text-anchor="start">A</text><text x="248" y="163" text-anchor="start">A</text>
   </g>
   <g fill="currentColor" font-size="13">
    <text x="30" y="206" fill="var(--muted)">Top view, laid flat · broken-out section shows the core</text>
    <text x="589.5" y="384" text-anchor="middle" fill="var(--muted)">Section A–A (2:1)</text>
    <text x="30" y="240" font-weight="600">Parts</text>
    <text x="30" y="265"><tspan font-weight="600">1</tspan><tspan x="50" font-weight="600">Woven cord</tspan><tspan x="150">550 paracord, cobra weave, ≈ 3 m</tspan></text>
    <text x="30" y="288"><tspan font-weight="600">2</tspan><tspan x="50" font-weight="600">Core</tspan><tspan x="150">paracord sheath, inner strands removed</tspan></text>
    <text x="30" y="311"><tspan font-weight="600">3</tspan><tspan x="50" font-weight="600">Toothpick</tspan><tspan x="150">wood, Ø2 × 65, starts 24 from buckle end</tspan></text>
    <text x="30" y="334"><tspan font-weight="600">4</tspan><tspan x="50" font-weight="600">Buckle</tspan><tspan x="150">plastic side-release</tspan></text>
    <text x="40" y="398" font-size="16" font-weight="600">Paracord bracelet</text>
    <text x="240" y="384" fill="var(--muted)">Units</text><text x="240" y="408">mm</text>
    <text x="310" y="384" fill="var(--muted)">Date</text><text x="310" y="408">2026-12-21</text>
    <text x="30" y="444" fill="var(--muted)">Example numbers — measure your own bracelet.</text>
   </g>`,
});

// The peg is drawn in mm with its axis on y = 0, then scaled by 5
const pegSolution = (() => {
  const half = '<path d="M0 0H8A2.5 2.5 0 0 0 13 0H26.8A3.2 3.2 0 0 0 33.2 0L72 4.5V10L34 8H18A1 1 0 0 0 16 8H6L0 4Z" fill="var(--f1)"/>';
  const spring = `<path d="M30 3.2L17 8M30 -3.2L17 -8" stroke-width="3.5"/><circle r="3.2" cx="30" cy="0" fill="var(--bg)"/><circle r="2.2" cx="30" cy="0"/>
    <circle r=".7" cx="17" cy="8" fill="currentColor"/><circle r=".7" cx="17" cy="-8" fill="currentColor"/>`;
  const place = (axisY, content, flip = 1) =>
    `<g transform="translate(200 ${axisY}) scale(5 ${5 * flip})" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${content.replaceAll('/>', ' vector-effect="non-scaling-stroke"/>')}</g>`;
  return drawingSheet({
    label: 'Example sheet for a clothes peg: assembled front view, exploded sketch with two halves and a spring on one line, parts list and title block.',
    height: 585,
    body: `
    ${place(110, half, -1)}${place(110, half)}${place(110, spring)}
    ${place(255, half, -1)}${place(310, spring)}${place(365, half)}
    ${centreLines('M350 200V420')}
    ${balloon(1, [640, 215], [500, 232])}${balloon(1, [640, 405], [500, 388])}${balloon(2, [640, 310], [366, 310])}
    ${horizontalDimension({ from: [200, 90], to: [560, 60], at: 36, text: '72' })}
    ${verticalDimension({ from: [560, 60], to: [560, 160], at: 600, text: '20' })}
    ${caption(200, 180, 'Assembled, front')}${caption(200, 440, 'Exploded sketch')}
    ${partsList(478, [['Half', 'beech, 72 × 10 wide, quantity 2'], ['Spring', 'steel wire Ø1, quantity 1']])}
    ${caption(30, 570, 'The coil sits in the round grooves, its ends hook over the outer notches.')}
    ${titleBlock({ name: 'Clothes peg', scale: '2:1', top: 462, note: 'Example numbers: measure your own peg.' })}`,
  });
})();
