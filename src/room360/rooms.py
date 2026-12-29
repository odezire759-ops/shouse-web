"""S.House 360 rooms: places (same coordinates as rooms/*.py panos), viewpoints and words in four languages.
view: (id, place, look-at, zoom factor or None, tag position in the whole-room picture)"""
P = {  # place names
 'entry':   ('ทางเข้า', 'Entrance', '入口', '入口'),
 'room':    ('กลางห้อง', 'Middle of the room', '房间中央', '部屋の中央'),
 'bed':     ('ข้างเตียง', 'By the bed', '床边', 'ベッドの横'),
 'dining':  ('มุมทานข้าว', 'Dining nook', '用餐角', 'ダイニング'),
 'window':  ('ริมหน้าต่าง', 'By the window', '窗边', '窓ぎわ'),
 'bath':    ('ห้องน้ำ', 'Bathroom', '浴室', 'バスルーム'),
 'balcony': ('ระเบียง', 'Balcony', '阳台', 'バルコニー'),
}
V = {  # button names
 'entry':   ('ทางเข้า', 'Entrance', '入口', '入口'),
 'bed':     ('เตียง', 'Bed', '床', 'ベッド'),
 'bedm':    ('เตียง · ผนังหินอ่อน', 'Bed', '床 · 大理石墙', 'ベッド · 大理石の壁'),
 'bedg':    ('เตียง · ชั้นกระจก', 'Bed & shelves', '床 · 玻璃层架', 'ベッド · ガラス棚'),
 'sofa':    ('โซฟา', 'Sofa', '沙发', 'ソファ'),
 'sofaw':   ('โซฟา · หน้าต่าง', 'Sofa & window', '沙发 · 窗户', 'ソファ · 窓'),
 'closet':  ('ตู้เสื้อผ้า', 'Wardrobe', '衣柜', 'クローゼット'),
 'tv':      ('ทีวี · ตู้เย็น', 'TV & fridge', '电视 · 冰箱', 'テレビ · 冷蔵庫'),
 'desk':    ('โต๊ะ · กระจก', 'Desk & mirror', '书桌 · 镜子', 'デスク · 鏡'),
 'deskd':   ('โต๊ะ · ตู้ลิ้นชัก', 'Desk & drawers', '书桌 · 抽屉柜', 'デスク · 引き出し'),
 'deskw':   ('ตู้ · โต๊ะแต่งตัว', 'Wardrobe & desk', '衣柜 · 梳妆台', 'クローゼット · ドレッサー'),
 'dining':  ('มุมทานข้าว', 'Dining nook', '用餐角', 'ダイニング'),
 'window':  ('หน้าต่าง · โต๊ะนั่ง', 'Window nook', '窗边桌椅', '窓ぎわのテーブル'),
 'tvcab':   ('ตู้ลิ้นชัก', 'Drawer cabinet', '抽屉柜', '引き出し収納'),
 'balcony': ('ระเบียง', 'Balcony', '阳台', 'バルコニー'),
 'bathm':   ('ห้องน้ำหินอ่อน', 'Marble bathroom', '大理石浴室', '大理石のバスルーム'),
 'bath':    ('ห้องน้ำ', 'Bathroom', '浴室', 'バスルーム'),
 'shower':  ('ฝักบัว Rain Shower', 'Rain shower', '花洒淋浴', 'レインシャワー'),
}
N0 = ('ภาพจำลอง 360 องศา ขนาดและของตกแต่งอาจต่างจากห้องจริงเล็กน้อย วิวนอกหน้าต่างเป็นภาพสมมติ',
      'Computer-made 360° pictures. Size and furnishings may differ slightly from the actual room. The view outside is not the real view.',
      '360°电脑模拟图，尺寸和家具可能与实际房间略有不同，窗外景色为示意。',
      '360°のCG画像です。広さや家具は実際のお部屋と多少異なる場合があります。窓の外の景色はイメージです。')
TVX = ('ทีวี-ตู้เย็นนำมาเองหรือเช่าได้', 'TV and fridge: bring your own or rent from us.', '电视、冰箱可自带或向我们租借。', 'テレビ・冷蔵庫は持ち込み、または当方でのレンタルが可能です。')
N1 = tuple(a + (' · ' if i == 0 else ' ' if i == 1 else '') + b for i, (a, b) in enumerate(zip(N0, TVX)))
A = ('ภาพ 360 องศาของ%s ที่ S.House', '360° view of the %s at S.House', 'S.House %s 360°全景', 'S.House %s の360°ビュー')
R = {}
R['dlx26'] = dict(
 title=('ห้อง Deluxe Studio 26 ตร.ม.', 'Deluxe Studio 26 sq.m.', 'Deluxe Studio 26平方米', 'Deluxe Studio 26㎡'),
 meta=(('ทีวี · ตู้เย็นเล็ก · ห้องน้ำหินอ่อน Rain Shower', 'ระเบียงส่วนตัว · ตู้เสื้อผ้าบิลท์อิน · พื้นไม้ลามิเนต'), ('TV · Mini fridge · Marble rain-shower bathroom', 'Private balcony · Built-in wardrobe · Wood-look floor'),
       ('电视 · 小冰箱 · 大理石浴室（花洒淋浴）', '独立阳台 · 嵌入式衣柜 · 木纹地板'), ('テレビ · ミニ冷蔵庫 · 大理石のバスルーム（レインシャワー）', '専用バルコニー · ビルトインクローゼット · 木目調の床')), note=N0,
 pts={'entry': (1.9, 1.5, 1.65), 'room': (.35, 1.45, .55), 'bed': (-1.1, 1.45, 1.0), 'bath': (-1.85, 1.45, -3.35), 'balcony': (.55, 1.5, -3.05)},
 to={'entry': 'room bed', 'room': 'entry bed bath balcony', 'bed': 'entry room bath balcony', 'bath': 'room bed', 'balcony': 'room bed'},
 look={'entry': (-1.2, .95, -.6), 'bath': (-2.1, 1.0, -4.5), 'balcony': (.4, .9, -8)},
 views=[('entry', 'entry', (-1.2, .95, -.6), 1, (1.9, 1.0, 1.9)), ('bedm', 'room', (-2.6, .85, -.75), 1, (-1.75, 1.0, -.6)), ('sofa', 'room', (-2.75, .7, 1.45), .9, (-2.3, .95, 1.5)), ('closet', 'room', (2.8, 1.1, -.35), 1, (2.4, 1.7, -.7)), ('tv', 'room', (2.8, 1.0, .75), .8, (2.5, 1.0, .75)),
        ('balcony', 'balcony', (.4, .9, -8), 1, (1.0, .9, -3.1)), ('bathm', 'bath', (-2.3, 1.0, -4.5), 1, (-2.2, 1.5, -3.2)), ('shower', 'bath', (-1.1, 1.62, -4.4), 1, (-1.15, 1.9, -4.2))])
R['dlx26c'] = dict(
 title=('ห้อง Deluxe Studio หัวมุม 27 ตร.ม.', 'Deluxe Studio Corner Room 27 sq.m.', 'Deluxe Studio 转角房 27平方米', 'Deluxe Studio 角部屋 27㎡'),
 meta=(('หน้าต่างบานใหญ่หลังโซฟา · ระเบียงส่วนตัว', 'ทีวี · ตู้เย็นเล็ก · ห้องน้ำหินอ่อน Rain Shower · ตู้เสื้อผ้าบิลท์อิน'), ('Big window behind the sofa · Private balcony', 'TV · Mini fridge · Marble rain-shower bathroom · Built-in wardrobe'),
       ('沙发后有大窗 · 独立阳台', '电视 · 小冰箱 · 大理石浴室（花洒淋浴） · 嵌入式衣柜'), ('ソファの後ろに大きな窓 · 専用バルコニー', 'テレビ · ミニ冷蔵庫 · 大理石のバスルーム（レインシャワー） · ビルトインクローゼット')), note=N0,
 pts={'entry': (-1.0, 1.5, 2.1), 'room': (-.55, 1.45, -.10), 'bath': (-1.05, 1.45, -3.25), 'balcony': (.55, 1.5, -3.35)},
 to={'entry': 'room', 'room': 'entry bath balcony', 'bath': 'room', 'balcony': 'room'},
 look={'entry': (.6, .9, -1.6), 'bath': (-1.2, 1.0, -4.4), 'balcony': (.6, .9, -8)},
 views=[('entry', 'entry', (.6, .9, -1.6), 1, (-1.0, 1.0, 2.3)), ('bedm', 'room', (1.6, .85, 1.5), 1, (.9, 1.0, 1.55)), ('sofaw', 'room', (1.7, 1.0, -1.65), 1, (1.35, 1.2, -1.6)), ('closet', 'room', (-1.8, 1.1, -2.0), 1, (-1.45, 1.8, -2.0)), ('tv', 'room', (-1.8, 1.0, -1.0), .85, (-1.55, 1.1, -1.0)),
        ('balcony', 'balcony', (.6, .9, -8), 1, (.7, .9, -3.35)), ('bathm', 'bath', (-1.35, 1.0, -4.4), 1, (-1.35, 1.6, -3.4)), ('shower', 'bath', (-.62, 1.62, -4.3), 1, (-.6, 2.0, -4.15))])
R['dlx35'] = dict(
 title=('ห้อง Deluxe 35 ตร.ม.', 'Deluxe Room 35 sq.m.', 'Deluxe Room 35平方米', 'Deluxe Room 35㎡'),
 meta=(('ห้องหัวมุม · ระเบียงส่วนตัววิวเมือง', 'มีมุมนั่งทานข้าวริมหน้าต่าง · ห้องน้ำในตัว'), ('Corner room · Private balcony with city view', 'Window alcove with dining table · En-suite bathroom'),
       ('转角房 · 独立阳台，城市景观', '窗边用餐角 · 独立卫浴'), ('角部屋 · シティビューの専用バルコニー', '窓ぎわのダイニングコーナー · 専用バスルーム')), note=N1,
 pts={'entry': (-1.95, 1.5, 1.65), 'room': (-.60, 1.45, .10), 'dining': (-.25, 1.45, -1.80), 'bath': (1.5, 1.45, .95), 'balcony': (1.3, 1.5, -3.0)},
 to={'entry': 'room dining', 'room': 'entry dining bath', 'dining': 'entry room balcony', 'bath': 'room', 'balcony': 'dining room'},
 look={'entry': (1.0, .9, -1.2), 'bath': (2.4, .95, 1.1), 'balcony': (1.3, .9, -8), 'dining': (-1.5, .8, -2.9)},
 views=[('entry', 'entry', (1.0, .9, -1.2), 1, (-2.2, 1.0, 1.8)), ('bed', 'room', (2.6, .8, -1.15), 1, (1.7, 1.0, -1.1)), ('closet', 'room', (-.75, 1.0, 2.3), 1, (-.75, 1.9, 2.1)), ('deskd', 'room', (-2.7, .95, -.05), 1, (-2.4, 1.2, .1)), ('dining', 'dining', (-1.5, .8, -2.9), 1, (-1.3, 1.0, -2.7)),
        ('balcony', 'balcony', (1.3, .9, -8), 1, (1.4, .9, -3.3)), ('bath', 'bath', (2.5, .95, 1.1), 1, (1.7, 1.6, 1.2))])
R['std26'] = dict(
 title=('ห้อง Standard 26 ตร.ม.', 'Standard Room 26 sq.m.', 'Standard 26平方米', 'Standard 26㎡'),
 meta=(('ระเบียงส่วนตัว · ห้องน้ำในตัว', 'ตู้เสื้อผ้า · โต๊ะเครื่องแป้ง · แอร์'), ('Private balcony · En-suite bathroom', 'Wardrobe · Dressing desk · Air-con'), ('独立阳台 · 独立卫浴', '衣柜 · 梳妆台 · 空调'), ('専用バルコニー · 専用バスルーム', 'クローゼット · ドレッサー · エアコン')), note=N1,
 pts={'entry': (1.35, 1.5, 1.95), 'room': (.62, 1.45, .60), 'bath': (-1.0, 1.45, -3.45), 'balcony': (.95, 1.5, -3.15)},
 to={'entry': 'room', 'room': 'entry bath balcony', 'bath': 'room', 'balcony': 'room'},
 look={'entry': (-1.0, .85, -1.4), 'bath': (-.4, .9, -4.3), 'balcony': (.95, .95, -8)},
 views=[('entry', 'entry', (-1.0, .85, -1.4), 1, (1.45, 1.0, 2.0)), ('bed', 'room', (-1.8, .65, -.35), 1, (-1.0, .9, -.3)), ('deskw', 'room', (2.0, 1.0, -1.0), 1, (1.75, 1.5, -1.0)), ('balcony', 'balcony', (.95, .95, -8), 1, (1.0, .9, -3.3)), ('bath', 'bath', (-.4, .9, -4.3), 1, (-.85, 1.6, -3.6))])
R['std27'] = dict(
 title=('ห้อง Standard Window 27 ตร.ม.', 'Standard Window Room 27 sq.m.', 'Standard Window 27平方米', 'Standard Window 27㎡'),
 meta=(('หน้าต่างบานใหญ่ · ระเบียงส่วนตัว', 'ชั้นกระจกหัวเตียง · มุมโต๊ะนั่งริมหน้าต่าง · ห้องน้ำในตัว'), ('Large window · Private balcony', 'Glass shelves above the bed · Window-side table nook · En-suite bathroom'), ('大窗 · 独立阳台', '床头玻璃层架 · 窗边桌椅 · 独立卫浴'), ('大きな窓 · 専用バルコニー', 'ベッド上のガラス棚 · 窓ぎわのテーブル · 専用バスルーム')), note=N1,
 pts={'entry': (-.95, 1.5, 2.1), 'room': (-.25, 1.45, .05), 'bath': (-1.05, 1.45, -3.45), 'balcony': (.55, 1.5, -3.3)},
 to={'entry': 'room', 'room': 'entry bath balcony', 'bath': 'room', 'balcony': 'room'},
 look={'entry': (.6, .9, -1.6), 'bath': (-1.0, .95, -4.4), 'balcony': (.6, .95, -8)},
 views=[('entry', 'entry', (.6, .9, -1.6), 1, (-.95, 1.0, 2.3)), ('bedg', 'room', (1.6, 1.0, 1.65), 1, (.95, 1.0, 1.7)), ('window', 'room', (1.6, .95, -1.75), 1, (1.2, 1.1, -1.6)), ('desk', 'room', (-1.8, 1.1, -.6), 1, (-1.55, 1.4, -.65)), ('closet', 'room', (-1.8, 1.1, -1.95), .9, (-1.5, 1.7, -1.95)), ('tvcab', 'room', (-1.8, .6, 1.45), .9, (-1.55, .9, 1.45)),
        ('balcony', 'balcony', (.6, .95, -8), 1, (.8, .9, -3.35)), ('bath', 'bath', (-1.0, .95, -4.4), 1, (-1.1, 1.6, -3.6))])
R['std31'] = dict(
 title=('ห้อง Standard Window 31 ตร.ม.', 'Standard Window Room 31 sq.m.', 'Standard Window 31平方米', 'Standard Window 31㎡'),
 meta=(('หน้าต่างบานใหญ่ · ระเบียงส่วนตัว', 'มุมโต๊ะนั่งริมหน้าต่าง · ห้องน้ำในตัว'), ('Large window · Private balcony', 'Window-side table nook · En-suite bathroom'), ('大窗 · 独立阳台', '窗边桌椅 · 独立卫浴'), ('大きな窓 · 専用バルコニー', '窓ぎわのテーブル · 専用バスルーム')), note=N1,
 pts={'entry': (1.3, 1.5, 2.1), 'room': (-.35, 1.45, .95), 'window': (-1.05, 1.45, -1.45), 'bath': (-3.2, 1.45, -2.0), 'balcony': (-2.75, 1.5, 1.3)},
 to={'entry': 'room window', 'room': 'entry window balcony', 'window': 'entry room bath', 'bath': 'window', 'balcony': 'room'},
 look={'entry': (-.6, .9, -1.5), 'bath': (-4.3, .95, -2.0), 'balcony': (-8, .95, 1.0), 'window': (.1, .9, -2.8)},
 views=[('entry', 'entry', (-.6, .9, -1.5), 1, (1.45, 1.0, 2.3)), ('bed', 'room', (1.9, .6, -.9), 1, (1.2, .9, -.75)), ('closet', 'room', (-.95, 1.0, 2.75), 1, (-.95, 1.8, 2.5)), ('desk', 'room', (-2.0, .95, .1), 1, (-1.7, 1.3, .1)), ('window', 'window', (.1, .9, -2.8), 1, (.05, 1.1, -2.3)), ('balcony', 'balcony', (-8, .95, 1.0), 1, (-2.8, .9, 1.4)), ('bath', 'bath', (-4.4, .95, -2.0), 1, (-3.3, 1.6, -1.95))])
L4 = ('th', 'en', 'zh', 'ja')
VID = {'bedm': 'bed', 'bedg': 'bed', 'sofaw': 'sofa', 'deskd': 'desk', 'deskw': 'desk', 'bathm': 'bath'}
def data(r, cam):
    q = R[r]; d = {'id': r, 'cam': cam}
    for i, l in enumerate(L4): t = q['title'][i]; d[l] = {'title': t, 'meta': list(q['meta'][i]), 'note': q['note'][i], 'aria': A[i] % t}
    d['pts'] = {k: {**dict(zip(L4, P[k])), 'x': x, 'z': z, 'h': h, 'to': q['to'][k].split(), **({'look': q['look'][k]} if k in q['look'] else {})} for k, (x, h, z) in q['pts'].items()}
    d['views'] = [{'id': VID.get(i, i), **dict(zip(L4, V[i])), 's': s, 'at': at, 'f': f, 'tag': tag} for i, s, at, f, tag in q['views']]
    return d
