var A = function (c, n) { var s = ''; for (var i = 0; i < n; i++) s += c; return s; };
var cases = [
  [/(a+)+b/, A('a', 22) + '!ab'],
  [/^(\w+\s?)*$/, 'aaaa bbbb cccc dddd eeee ffff!'],
  [/(a|aa)+c/, A('a', 28) + 'x aac'],
  [/(x+x+)+y/, A('x', 20) + '!xy'],
  [/(\d+)*:(\w*?)z/, A('1', 24) + '!: 12:ab z 1:abz'],
  [/(?:a|b|ab)*c/, A('ab', 14) + '!abc'],
  [/(a*)*$/, A('a', 25) + '!'],
  [/(a*)+b/, A('a', 25) + '!b'],
  [/((a+?)+?)$/, A('a', 22) + '!aa'],
  [/(a+)+$/i, A('A', 24) + '!'],
  [/(?:(a)|b)+c/, A('ab', 12) + 'x' + 'bac'],
  [/(é+)+z/u, A('é', 20) + '!éz'],
  [/^(([a-z])+.)+[A-Z]([a-z])+$/, 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!'],
];
var out = cases.map(function (c) { try { var m = c[0].exec(c[1]); return m ? m.index + ":" + JSON.stringify(Array.from(m)) : "null"; } catch (e) { return e.name; } });
