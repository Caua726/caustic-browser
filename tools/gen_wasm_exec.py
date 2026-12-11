#!/usr/bin/env python3
# Writes src/motor/rt/wasm_exec.cst: the interpreter's loop, its instructions in a tree of
# comparisons, since a chain of them would cost a hundred for the last.
A='*cast(*i64, sp - 16)'; B='*cast(*i64, sp - 8)'; C='*cast(*i64, sp - 24)'
M='4294967295'
def pop(): return 'sp = sp - 8;'
c={}
# ── Control, in the low numbers. ──
c[1]='let is i64 as i = *cast(*i64, pc + 8);\n*cast(*i64, sp) = *cast(*i64, fp + i * 8);\nsp = sp + 8; pc = pc + 16;'   # local.get
c[2]='let is i64 as i = *cast(*i64, pc + 8);\nsp = sp - 8; *cast(*i64, fp + i * 8) = *cast(*i64, sp);\npc = pc + 16;'  # local.set
c[3]='let is i64 as i = *cast(*i64, pc + 8);\n*cast(*i64, fp + i * 8) = *cast(*i64, sp - 8);\npc = pc + 16;'           # local.tee
c[4]='*cast(*i64, sp) = *cast(*i64, pc + 8);\nsp = sp + 8; pc = pc + 16;'                                               # const
c[5]='sp = sp - 8;\nif (*cast(*i64, sp) != 0) { if (*cast(*i64, pc + 8) <= pc - code) { w_heat(cur); }\npc = code + *cast(*i64, pc + 8); } else { pc = pc + 16; }'              # jump if
c[6]='sp = sp - 8;\nif (*cast(*i64, sp) == 0) { if (*cast(*i64, pc + 8) <= pc - code) { w_heat(cur); }\npc = code + *cast(*i64, pc + 8); } else { pc = pc + 16; }'              # jump if not
c[7]='if (*cast(*i64, pc + 8) <= pc - code) { w_heat(cur); }\npc = code + *cast(*i64, pc + 8);'                                                                                 # jump
BRK='''if (*cast(*i64, pc + 8) <= pc - code) { w_heat(cur); }
let is i64 as keep = *cast(*i64, pc + 16);
let is i64 as to = base + *cast(*i64, pc + 24) * 8;
let is i64 as from = sp - keep * 8;
let is i64 as ki with mut = 0;
while (ki < keep) { *cast(*i64, to + ki * 8) = *cast(*i64, from + ki * 8); ki = ki + 1; }
sp = to + keep * 8;
pc = code + *cast(*i64, pc + 8);'''
c[8]=BRK                                                                                                                 # br, dropping what is above
c[9]='sp = sp - 8;\nif (*cast(*i64, sp) != 0) {\n'+BRK+'\n} else { pc = pc + 32; }'                                      # br_if likewise
c[10]='''sp = sp - 8;
let is i64 as n = *cast(*i64, pc + 8);
let is i64 as w with mut = *cast(*i64, sp);
if (w < 0 || w >= n) { w = n; }
let is i64 as slot = pc + 16 + w * 24;
let is i64 as keep = *cast(*i64, slot + 8);
let is i64 as to = base + *cast(*i64, slot + 16) * 8;
let is i64 as from = sp - keep * 8;
let is i64 as ki with mut = 0;
while (ki < keep) { *cast(*i64, to + ki * 8) = *cast(*i64, from + ki * 8); ki = ki + 1; }
sp = to + keep * 8;
pc = code + *cast(*i64, slot);'''                                                                                        # br_table
RET='''let is i64 as nr = cur.nres;
let is i64 as from = sp - nr * 8;
let is i64 as ri with mut = 0;
while (ri < nr) { *cast(*i64, fp + ri * 8) = *cast(*i64, from + ri * 8); ri = ri + 1; }
sp = fp + nr * 8;
if (w_fd == entry_fd) { w_sp = sp; return 0; }
w_fd = w_fd - 3;
pc = w_frames[w_fd]; fp = w_frames[w_fd + 1]; cur = cast(*WFunc, w_frames[w_fd + 2]);
code = cast(i64, cur.code);
base = fp + cur.nlocals * 8;
if (cur.inst.mem0 != null) { mb = cur.inst.mem0.base; ml = cur.inst.mem0.size; } else { mb = 0; ml = 0; }'''
c[11]=RET
CALL='''if (callee.kind == 1) {
w_sp = sp;
sp = w_host(callee, sp);
if (cur.inst.mem0 != null) { mb = cur.inst.mem0.base; ml = cur.inst.mem0.size; }
pc = pc + NEXT;
} else {
if (cast(i64, callee.code) == 0) { w_compile(callee); }
if (callee.native == 0) { w_heat(callee); }
if (callee.native != 0) {
w_ncall(callee, sp);
sp = w_sp;
if (cur.inst.mem0 != null) { mb = cur.inst.mem0.base; ml = cur.inst.mem0.size; }
pc = pc + NEXT;
} else {
if (w_fd + 3 >= W_FRAMES || sp + callee.need * 8 >= w_stack_end) { w_sp = sp; rt_error("RangeError", "Maximum call stack size exceeded"); }
w_frames[w_fd] = pc + NEXT; w_frames[w_fd + 1] = fp; w_frames[w_fd + 2] = cast(i64, cur);
w_fd = w_fd + 3;
cur = callee;
fp = sp - cur.nparams * 8;
let is i64 as lz with mut = sp;
base = fp + cur.nlocals * 8;
while (lz < base) { *cast(*i64, lz) = 0; lz = lz + 8; }
sp = base;
code = cast(i64, cur.code);
pc = code;
if (cur.inst.mem0 != null) { mb = cur.inst.mem0.base; ml = cur.inst.mem0.size; } else { mb = 0; ml = 0; }
}
}'''
c[12]='let is *WFunc as callee = cast(*WFunc, *cast(*i64, pc + 8));\n'+CALL.replace('NEXT','16')
c[13]='''sp = sp - 8;
let is *WTable as tb = cast(*WTable, *cast(*i64, pc + 16));
let is i64 as ti = *cast(*i64, sp);
if (ti >= tb.n) { w_trap("table index is out of bounds"); }
let is *WFunc as callee = cast(*WFunc, tb.e[ti]);
if (cast(i64, callee) == 0) { w_trap("null function or function signature mismatch"); }
if (w_same_type(callee.ty, cast(*WType, *cast(*i64, pc + 8))) == 0) { w_trap("null function or function signature mismatch"); }
'''+CALL.replace('NEXT','24')
c[14]='sp = sp - 8; pc = pc + 8;'                                                     # drop
c[15]='''sp = sp - 16;
if (*cast(*i64, sp + 8) == 0) { *cast(*i64, sp - 8) = *cast(*i64, sp); }
pc = pc + 8;'''                                                                      # select
c[16]='*cast(*i64, sp) = *cast(*i64, *cast(*i64, pc + 8));\nsp = sp + 8; pc = pc + 16;'                  # global.get
c[17]='sp = sp - 8; *cast(*i64, *cast(*i64, pc + 8)) = *cast(*i64, sp);\npc = pc + 16;'                  # global.set
c[18]='w_trap("unreachable");'
c[19]='*cast(*i64, sp) = ml / 65536;\nsp = sp + 8; pc = pc + 8;'                                         # memory.size
c[20]='''*cast(*i64, sp - 8) = w_mem_grow(cur.inst.mem0, *cast(*i64, sp - 8)) & 4294967295;
mb = cur.inst.mem0.base; ml = cur.inst.mem0.size;
pc = pc + 8;'''                                                                                          # memory.grow
c[21]='''sp = sp - 3 * 8;
w_sp = sp;
w_misc(cur, *cast(*i64, pc + 8), *cast(*i64, pc + 16), *cast(*i64, pc + 24), *cast(*i64, sp), *cast(*i64, sp + 8), *cast(*i64, sp + 16));
pc = pc + 32;'''                                                                                         # three on the stack: copies, fills, inits
c[22]='w_drop_seg(cur, *cast(*i64, pc + 8), *cast(*i64, pc + 16));\npc = pc + 24;'                        # data.drop, elem.drop
c[23]='''let is *WTable as tb = cast(*WTable, *cast(*i64, pc + 8));
let is i64 as ti = *cast(*i64, sp - 8);
if (ti >= tb.n) { w_trap("table index is out of bounds"); }
*cast(*i64, sp - 8) = tb.e[ti];
pc = pc + 16;'''                                                                                         # table.get
c[24]='''sp = sp - 16;
let is *WTable as tb = cast(*WTable, *cast(*i64, pc + 8));
let is i64 as ti = *cast(*i64, sp);
if (ti >= tb.n) { w_trap("table index is out of bounds"); }
tb.e[ti] = *cast(*i64, sp + 8);
pc = pc + 16;'''                                                                                         # table.set
c[25]='*cast(*i64, sp) = cast(*WTable, *cast(*i64, pc + 8)).n;\nsp = sp + 8; pc = pc + 16;'              # table.size
c[26]='''sp = sp - 8;
*cast(*i64, sp - 8) = w_table_grow(cast(*WTable, *cast(*i64, pc + 8)), *cast(*i64, sp), *cast(*i64, sp - 8)) & 4294967295;
pc = pc + 16;'''                                                                                         # table.grow
c[27]='*cast(*i64, sp - 8) = cast(i64, *cast(*i64, sp - 8) == 0);\npc = pc + 8;'                          # ref.is_null
# ── Memory, at the numbers wasm has for it. ──
def load(op,size,expr):
    c[op]=f'''let is i64 as ea = *cast(*i64, sp - 8) + *cast(*i64, pc + 8);
if (ea + {size} > ml) {{ w_trap("memory access out of bounds"); }}
*cast(*i64, sp - 8) = {expr};
pc = pc + 16;'''
def store(op,size,stmt):
    c[op]=f'''let is i64 as ea = *cast(*i64, sp - 16) + *cast(*i64, pc + 8);
if (ea + {size} > ml) {{ w_trap("memory access out of bounds"); }}
{stmt}
sp = sp - 16;
pc = pc + 16;'''
U8='cast(i64, *cast(*u8, mb + ea))'; U16='cast(i64, *cast(*u16, mb + ea))'; U32='cast(i64, *cast(*u32, mb + ea))'
load(0x28,4,U32); load(0x29,8,'*cast(*i64, mb + ea)'); load(0x2a,4,U32); load(0x2b,8,'*cast(*i64, mb + ea)')
load(0x2c,1,f'(({U8} << 56) >> 56) & {M}'); load(0x2d,1,U8); load(0x2e,2,f'(({U16} << 48) >> 48) & {M}'); load(0x2f,2,U16)
load(0x30,1,f'({U8} << 56) >> 56'); load(0x31,1,U8); load(0x32,2,f'({U16} << 48) >> 48'); load(0x33,2,U16)
load(0x34,4,f'({U32} << 32) >> 32'); load(0x35,4,U32)
S32=f'*cast(*u32, mb + ea) = cast(u32, {B});'; S64=f'*cast(*i64, mb + ea) = {B};'
S8=f'*cast(*u8, mb + ea) = cast(u8, {B} & 255);'; S16=f'*cast(*u16, mb + ea) = cast(u16, {B} & 65535);'
store(0x36,4,S32); store(0x37,8,S64); store(0x38,4,S32); store(0x39,8,S64); store(0x3a,1,S8); store(0x3b,2,S16)
store(0x3c,1,S8); store(0x3d,2,S16); store(0x3e,4,S32)
# ── Numbers. ──
def s(x): return f'(({x} << 32) >> 32)'
def un(op,body): c[op]=body+'\npc = pc + 8;'
def bin_(op,expr): c[op]=f'{A} = {expr};\nsp = sp - 8; pc = pc + 8;'
un(0x45,f'{B} = cast(i64, {B} == 0);')
bin_(0x46,f'cast(i64, {A} == {B})'); bin_(0x47,f'cast(i64, {A} != {B})')
bin_(0x48,f'cast(i64, {s(A)} < {s(B)})'); bin_(0x49,f'cast(i64, {A} < {B})')
bin_(0x4a,f'cast(i64, {s(A)} > {s(B)})'); bin_(0x4b,f'cast(i64, {A} > {B})')
bin_(0x4c,f'cast(i64, {s(A)} <= {s(B)})'); bin_(0x4d,f'cast(i64, {A} <= {B})')
bin_(0x4e,f'cast(i64, {s(A)} >= {s(B)})'); bin_(0x4f,f'cast(i64, {A} >= {B})')
un(0x50,f'{B} = cast(i64, {B} == 0);')
bin_(0x51,f'cast(i64, {A} == {B})'); bin_(0x52,f'cast(i64, {A} != {B})')
U=lambda x:f'cast(u64, {x})'
bin_(0x53,f'cast(i64, {A} < {B})'); bin_(0x54,f'cast(i64, {U(A)} < {U(B)})')
bin_(0x55,f'cast(i64, {A} > {B})'); bin_(0x56,f'cast(i64, {U(A)} > {U(B)})')
bin_(0x57,f'cast(i64, {A} <= {B})'); bin_(0x58,f'cast(i64, {U(A)} <= {U(B)})')
bin_(0x59,f'cast(i64, {A} >= {B})'); bin_(0x5a,f'cast(i64, {U(A)} >= {U(B)})')
F32a='w_f32(sp - 16)'; F32b='w_f32(sp - 8)'; F64a='*cast(*f64, sp - 16)'; F64b='*cast(*f64, sp - 8)'
for op,o in zip(range(0x5b,0x61),['==','!=','<','>','<=','>=']): bin_(op,f'cast(i64, {F32a} {o} {F32b})')
for op,o in zip(range(0x61,0x67),['==','!=','<','>','<=','>=']): c[op]=f'let is i64 as rv = cast(i64, {F64a} {o} {F64b});\n{A} = rv;\nsp = sp - 8; pc = pc + 8;'
un(0x67,f'{B} = w_clz({B} & {M}) - 32;'); un(0x68,f'{B} = w_ctz32({B});'); un(0x69,f'{B} = w_pop({B} & {M});')
bin_(0x6a,f'({A} + {B}) & {M}'); bin_(0x6b,f'({A} - {B}) & {M}'); bin_(0x6c,f'({A} * {B}) & {M}')
c[0x6d]=f'''if ({B} == 0) {{ w_trap("divide by zero"); }}
if ({A} == 2147483648 && {B} == {M}) {{ w_trap("divide result unrepresentable"); }}
{A} = ({s(A)} / {s(B)}) & {M};
sp = sp - 8; pc = pc + 8;'''
c[0x6e]=f'if ({B} == 0) {{ w_trap("divide by zero"); }}\n{A} = {A} / {B};\nsp = sp - 8; pc = pc + 8;'
c[0x6f]=f'''if ({B} == 0) {{ w_trap("remainder by zero"); }}
if ({B} == {M}) {{ {A} = 0; }} else {{ {A} = ({s(A)} % {s(B)}) & {M}; }}
sp = sp - 8; pc = pc + 8;'''
c[0x70]=f'if ({B} == 0) {{ w_trap("remainder by zero"); }}\n{A} = {A} % {B};\nsp = sp - 8; pc = pc + 8;'
bin_(0x71,f'{A} & {B}'); bin_(0x72,f'{A} | {B}'); bin_(0x73,f'{A} ^ {B}')
bin_(0x74,f'({A} << ({B} & 31)) & {M}'); bin_(0x75,f'({s(A)} >> ({B} & 31)) & {M}'); bin_(0x76,f'{A} >> ({B} & 31)')
bin_(0x77,f'w_rotl32({A}, {B} & 31)'); bin_(0x78,f'w_rotl32({A}, (32 - ({B} & 31)) & 31)')
un(0x79,f'{B} = w_clz({B});'); un(0x7a,f'{B} = w_ctz64({B});'); un(0x7b,f'{B} = w_pop({B});')
bin_(0x7c,f'{A} + {B}'); bin_(0x7d,f'{A} - {B}'); bin_(0x7e,f'{A} * {B}')
c[0x7f]=f'''if ({B} == 0) {{ w_trap("divide by zero"); }}
if ({A} == w_min64 && {B} == 0 - 1) {{ w_trap("divide result unrepresentable"); }}
{A} = {A} / {B};
sp = sp - 8; pc = pc + 8;'''
c[0x80]=f'if ({B} == 0) {{ w_trap("divide by zero"); }}\n{A} = w_udiv({A}, {B});\nsp = sp - 8; pc = pc + 8;'
c[0x81]=f'''if ({B} == 0) {{ w_trap("remainder by zero"); }}
if ({B} == 0 - 1) {{ {A} = 0; }} else {{ {A} = {A} % {B}; }}
sp = sp - 8; pc = pc + 8;'''
c[0x82]=f'if ({B} == 0) {{ w_trap("remainder by zero"); }}\n{A} = {A} - w_udiv({A}, {B}) * {B};\nsp = sp - 8; pc = pc + 8;'
bin_(0x83,f'{A} & {B}'); bin_(0x84,f'{A} | {B}'); bin_(0x85,f'{A} ^ {B}')
bin_(0x86,f'{A} << ({B} & 63)'); bin_(0x87,f'{A} >> ({B} & 63)'); bin_(0x88,f'w_lsr({A}, {B} & 63)')
bin_(0x89,f'w_rotl64({A}, {B} & 63)'); bin_(0x8a,f'w_rotl64({A}, (64 - ({B} & 63)) & 63)')
def f32un(op,e): c[op]=f'w_f32_set(sp - 8, {e});\npc = pc + 8;'
def f32bin(op,e): c[op]=f'w_f32_set(sp - 16, {e});\nsp = sp - 8; pc = pc + 8;'
un(0x8b,f'{B} = {B} & 2147483647;'); un(0x8c,f'{B} = {B} ^ 2147483648;')
f32un(0x8d,f'math.ceil({F32b})'); f32un(0x8e,f'math.floor({F32b})'); f32un(0x8f,f'math.trunc({F32b})'); f32un(0x90,f'w_nearest({F32b})'); f32un(0x91,f'math.sqrt({F32b})')
f32bin(0x92,f'{F32a} + {F32b}'); f32bin(0x93,f'{F32a} - {F32b}'); f32bin(0x94,f'{F32a} * {F32b}'); f32bin(0x95,f'{F32a} / {F32b}')
f32bin(0x96,f'w_min({F32a}, {F32b})'); f32bin(0x97,f'w_max({F32a}, {F32b})')
bin_(0x98,f'({A} & 2147483647) | ({B} & 2147483648)')
SIGN='w_min64'
def f64un(op,e): c[op]=f'let is f64 as rv = {e};\n*cast(*f64, sp - 8) = rv;\npc = pc + 8;'
def f64bin(op,e): c[op]=f'let is f64 as rv = {e};\n*cast(*f64, sp - 16) = rv;\nsp = sp - 8; pc = pc + 8;'
un(0x99,f'{B} = {B} & (~{SIGN});'); un(0x9a,f'{B} = {B} ^ {SIGN};')
f64un(0x9b,f'math.ceil({F64b})'); f64un(0x9c,f'math.floor({F64b})'); f64un(0x9d,f'math.trunc({F64b})'); f64un(0x9e,f'w_nearest({F64b})'); f64un(0x9f,f'math.sqrt({F64b})')
f64bin(0xa0,f'{F64a} + {F64b}'); f64bin(0xa1,f'{F64a} - {F64b}'); f64bin(0xa2,f'{F64a} * {F64b}'); f64bin(0xa3,f'{F64a} / {F64b}')
f64bin(0xa4,f'w_min({F64a}, {F64b})'); f64bin(0xa5,f'w_max({F64a}, {F64b})')
bin_(0xa6,f'({A} & (~{SIGN})) | ({B} & {SIGN})')
un(0xa7,f'{B} = {B} & {M};')
un(0xa8,f'{B} = w_trunc({F32b}, 0.0 - 2147483649.0, 2147483648.0) & {M};')
un(0xa9,f'{B} = w_trunc({F32b}, 0.0 - 1.0, 4294967296.0) & {M};')
un(0xaa,f'{B} = w_trunc({F64b}, 0.0 - 2147483649.0, 2147483648.0) & {M};')
un(0xab,f'{B} = w_trunc({F64b}, 0.0 - 1.0, 4294967296.0) & {M};')
un(0xac,f'{B} = ({B} << 32) >> 32;'); un(0xad,f'{B} = {B} & {M};')
un(0xae,f'{B} = w_trunc64s({F32b});'); un(0xaf,f'{B} = w_trunc64u({F32b});')
un(0xb0,f'{B} = w_trunc64s({F64b});'); un(0xb1,f'{B} = w_trunc64u({F64b});')
f32un(0xb2,f'cast(f64, {s(B)})'); f32un(0xb3,f'cast(f64, {B})')
c[0xb4]=f'w_f32_from_i64(sp - 8, {B});\npc = pc + 8;'
c[0xb5]=f'w_f32_from_u64(sp - 8, {B});\npc = pc + 8;'
f32un(0xb6,F64b)
f64un(0xb7,f'cast(f64, {s(B)})'); f64un(0xb8,f'cast(f64, {B})'); f64un(0xb9,f'cast(f64, {B})'); f64un(0xba,f'w_u64_f64({B})')
f64un(0xbb,F32b)
# Reinterpretations: the bits are already what they are.
for op in (0xbc,0xbd,0xbe,0xbf): c[op]='pc = pc + 8;'
un(0xc0,f'{B} = (({B} << 56) >> 56) & {M};'); un(0xc1,f'{B} = (({B} << 48) >> 48) & {M};')
un(0xc2,f'{B} = ({B} << 56) >> 56;'); un(0xc3,f'{B} = ({B} << 48) >> 48;'); un(0xc4,f'{B} = ({B} << 32) >> 32;')
# trunc_sat, at 0x200.
for i,(val,lo,hi,mask) in enumerate([(F32b,'0.0 - 2147483649.0','2147483648.0',1),(F32b,'0.0 - 1.0','4294967296.0',2),(F64b,'0.0 - 2147483649.0','2147483648.0',1),(F64b,'0.0 - 1.0','4294967296.0',2)]):
    mn='0 - 2147483648' if mask==1 else '0'; mx='2147483647' if mask==1 else M
    un(0x200+i,f'{B} = w_sat({val}, {lo}, {hi}, {mn}, {mx}) & {M};')
un(0x204,f'{B} = w_sat64s({F32b});'); un(0x205,f'{B} = w_sat64u({F32b});'); un(0x206,f'{B} = w_sat64s({F64b});'); un(0x207,f'{B} = w_sat64u({F64b});')
ops=sorted(c)
def tree(lo,hi,ind):
    pad='    '*ind
    if hi-lo<=3:
        out=[]
        for i in range(lo,hi):
            body='\n'.join(pad+'    '+l for l in c[ops[i]].split('\n'))
            out.append(f'{pad}if (op == {ops[i]}) {{\n{body}\n{pad}    continue;\n{pad}}}')
        return '\n'.join(out)
    mid=(lo+hi)//2
    return f'{pad}if (op < {ops[mid]}) {{\n{tree(lo,mid,ind+1)}\n{pad}}} else {{\n{tree(mid,hi,ind+1)}\n{pad}}}'
hot=[1,2,4]
out=['// Generated by tools/gen_wasm_exec.py. The loop of the interpreter in wasm.cst.',
'fn w_exec(f0 as *WFunc) as i64 {',
'    let is *WFunc as cur with mut = f0;',
'    let is i64 as entry_fd = w_fd;',
'    let is i64 as code with mut = cast(i64, cur.code);',
'    let is i64 as pc with mut = code;',
'    let is i64 as sp with mut = w_sp;',
'    let is i64 as fp with mut = sp - cur.nparams * 8;',
'    let is i64 as base with mut = fp + cur.nlocals * 8;',
'    let is i64 as lz0 with mut = sp;',
'    while (lz0 < base) { *cast(*i64, lz0) = 0; lz0 = lz0 + 8; }',
'    sp = base;',
'    let is i64 as mb with mut = 0;',
'    let is i64 as ml with mut = 0;',
'    if (cur.inst.mem0 != null) { mb = cur.inst.mem0.base; ml = cur.inst.mem0.size; }',
'    while (1 == 1) {',
'        let is i64 as op = *cast(*i64, pc);']
out.append(tree(0,len(ops),2))
out+=['        w_trap("an instruction this does not know");','    }','    return 0;','}','']
# ── The same instructions as text, for compiling a hot function (wasm.cst, w_tier_text). ──
# Each straight-line one becomes its body with its operands written in. The stack's slots and
# the locals are variables of the compiled function (s<k>, l<i>: wt_rslot, wt_local), which the
# compiler can keep in registers; a body that takes the stack's address (floats, w_misc) has the
# slots it can touch written to memory before and read back after (wt_spill, wt_reload).
# Jumps, calls and returns are written by hand in wasm.cst.
import re

CONTROL={1,2,3,5,6,7,8,9,10,11,12,13}
TOK=re.compile(r'sp = sp ([+-]) ([0-9 *]+);|\*cast\(\*i64, sp(?: ([+-]) (\d+))?\)|\*cast\(\*i64, pc \+ (\d+)\)|\bsp\b')
def lit(t):
    return '"'+t.replace('\\','\\\\').replace('"','\\"').replace('\n','\\n')+'"'
def num(v): return str(v) if v>=0 else f'0 - {-v}'
tier=[]
for op in ops:
    if op in CONTROL: continue
    body=c[op]
    m=re.findall(r'pc = pc \+ (\d+);',body)
    size=int(m[0])//8 if m else 1
    body=re.sub(r'\s*pc = pc \+ \d+;','',body)
    pieces=[]; pos=0; d=0
    for mt in TOK.finditer(body):
        if mt.start()>pos: pieces.append(('s',body[pos:mt.start()]))
        if mt.group(1):
            v=eval(mt.group(2)); d += v if mt.group(1)=='+' else -v
        elif mt.group(0).startswith('*cast(*i64, sp'):
            off=int(mt.group(4)) if mt.group(4) else 0
            if mt.group(3)=='-': off=-off
            pieces.append(('slot',d+off))
        elif mt.group(5): pieces.append(('imm',int(mt.group(5))))
        else: pieces.append(('addr',d))
        pos=mt.end()
    if pos<len(body): pieces.append(('s',body[pos:]))
    txt=''.join(x[1] for x in pieces if x[0]=='s')
    if re.search(r'\bpc\b|\bcode\b|\bbase\b|continue|\bwhile\b',txt): continue
    mem=any(k=='addr' for k,_ in pieces)
    lines=[f'    if (op == {op}) {{']
    if mem: lines.append('        wt_spill(h);')
    lines.append('        wt_s("if (1 == 1) {\\n");')
    for k,v in pieces:
        if k=='s': lines.append(f'        wt_s({lit(v)});')
        elif k=='imm': lines.append(f'        wt_hex(*cast(*i64, pc + {v}));')
        elif k=='slot':
            fn='wt_mslot' if mem else 'wt_rslot'
            lines.append(f'        {fn}(h + {v});' if v>=0 else f'        {fn}(h - {-v});')
        else: lines.append(f'        wt_sp(h + {v});' if v>=0 else f'        wt_sp(h - {-v});')
    lines.append('        wt_s("\\n}\\n");')
    if mem: lines.append(f'        wt_reload(h + {num(d)});' if d>=0 else f'        wt_reload(h - {-d});')
    lines+=[f'        *size = {size};', f'        *delta = {num(d)};', '        return 1;', '    }']
    tier+=lines
out+=['// What an instruction is as text, at stack height h (bytes above base): 1 when it is one',
      '// of those written this way, with its size in words and what it does to the height.',
      'fn wt_op(op as i64, h as i64, pc as i64, size as *i64, delta as *i64) as i64 {']+tier+['    return 0;','}','']
open(__import__('os').environ.get('WASM_EXEC_OUT','src/motor/rt/wasm_exec.cst'),'w').write('\n'.join(out))
