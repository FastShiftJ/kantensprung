/* Schreibt demo.js: Eingaben für die Vorführung im Startbild. Nur für die drei Klassiker; die Kampagne bringt ihre eigenen mit. */
const solve = require('./solver.js'), LEVELS = require('../levels.js');
const out = LEVELS.map(d => solve(d, 8, 4, .08, true)).map((r, n) => (console.log(LEVELS[n].name, r.ok, 'Sprünge', r.jumps, r.keys?.length), r.keys || []));
require('fs').writeFileSync(__dirname + '/../demo.js', '/* Erzeugt von tools/demo.js */\nconst DEMOS = ' + JSON.stringify(out) + ';\n');
