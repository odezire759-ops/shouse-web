"""python3 src/room360/build.py  ->  room-3d/<room>/index.html ทั้ง 6 ห้อง (หน้าหมุนดูรอบห้อง 360 องศา 4 ภาษา)

ข้อความ 4 ภาษา + จุดยืน + ปุ่ม : rooms.py · หน้าเว็บ : template.html · ภาพรวมที่หมุนได้ : spin.js · มุมกล้องของภาพรวม : cam/<room>.json
ภาพอยู่ที่ room-3d/pano (360) และ room-3d/over (ภาพรวม 36 มุม) · ถ้าเปลี่ยนภาพ ให้เพิ่มเลข VER ไม่งั้นเครื่องลูกค้าอาจยังเห็นภาพเก่า"""
import sys, os, json; sys.dont_write_bytecode = True
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, '..', '..', 'room-3d'); sys.path.insert(0, H)
import rooms
VER = '1'
START = {'dlx26': 20, 'dlx26c': 340, 'dlx35': 240, 'std26': 340, 'std27': 340, 'std31': 340}      # overview: first angle
read = lambda f: open(os.path.join(H, f), encoding='utf8').read()
def cam(r):
    c = json.loads(read(f'cam/{r}.json')); c['t'] = [round(q, 4) for q in c['t']]; c['d'] = round(c['d'], 4); c['start'] = START[r]; return c
def page(r):
    dot = lambda q: q.replace(' · ', chr(160) + '· ')                                            # a line never starts with the dot
    t = '\n'.join(dot(q) if ' hint:' in q else q for q in read('template.html').split('\n'))
    d = dot('{\n' + f'{json.dumps(r)}:{json.dumps(rooms.data(r, cam(r)), ensure_ascii=False, separators=(",", ":"))}' + '\n}')
    for a, b in (('__SPIN__', read('spin.js').rstrip('\n')), ('__ROOMS__', d), ('__BASE__', '../'), ('__VER__', VER), ('__TITLE__', 'S.House ' + rooms.R[r]['title'][0]), ('__META__', '<meta name="robots" content="noindex">')):
        assert t.count(a) == 1, a; t = t.replace(a, b)
    return t
for r in START: open(os.path.join(OUT, r, 'index.html'), 'w', encoding='utf8', newline='\n').write(page(r))
