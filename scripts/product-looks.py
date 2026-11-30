# Gives every model its own frame colour and lens tint (no two alike), and rewrites
# the descriptions and spec lines in all six languages to match.
import json

# key: (hex, finish, {lang: name})
FRAMES = {
 'gold':      ('#c9a227','metal',   {'ar':'معدن دهبي','en':'gold metal','ru':'золотой металл','de':'Goldmetall','cs':'zlatý kov','pl':'złoty metal'}),
 'rosegold':  ('#c98a72','metal',   {'ar':'معدن ذهبي وردي','en':'rose-gold metal','ru':'металл розового золота','de':'Roségold','cs':'růžový kov','pl':'metal różowego złota'}),
 'silver':    ('#c6c9cc','metal',   {'ar':'معدن فضي','en':'silver metal','ru':'серебряный металл','de':'Silbermetall','cs':'stříbrný kov','pl':'srebrny metal'}),
 'gunmetal':  ('#4a4f55','metal',   {'ar':'معدن رمادي داكن','en':'gunmetal','ru':'тёмный металл','de':'Gunmetal','cs':'tmavý kov','pl':'ciemny metal'}),
 'blackmetal':('#17181a','metal',   {'ar':'معدن أسود','en':'black metal','ru':'чёрный металл','de':'Schwarzmetall','cs':'černý kov','pl':'czarny metal'}),
 'bronze':    ('#8a6a3f','metal',   {'ar':'معدن برونزي','en':'bronze metal','ru':'бронзовый металл','de':'Bronzemettall','cs':'bronzový kov','pl':'brązowy metal'}),
 'darkgold':  ('#a8821f','metal',   {'ar':'معدن ذهبي غامق','en':'antique-gold metal','ru':'металл старого золота','de':'Antikgold','cs':'starozlatý kov','pl':'metal starego złota'}),
 'copper':    ('#b06a44','metal',   {'ar':'معدن نحاسي','en':'copper metal','ru':'медный металл','de':'Kupfermetall','cs':'měděný kov','pl':'miedziany metal'}),
 'titanium':  ('#8f959a','metal',   {'ar':'معدن تيتانيوم','en':'titanium','ru':'титан','de':'Titan','cs':'titam','pl':'tytan'}),
 'chrome':    ('#dfe3e6','metal',   {'ar':'معدن كروم لامع','en':'polished chrome','ru':'полированный хром','de':'Chrom glänzend','cs':'leštěný chróm','pl':'polerowany chrom'}),
 'black':     ('#1b1b1d','acetate', {'ar':'أسيتات أسود','en':'black acetate','ru':'чёрный ацетат','de':'schwarzes Acetat','cs':'černý acetát','pl':'czarny acetat'}),
 'navy':      ('#12233a','acetate', {'ar':'أسيتات كحلي','en':'navy acetate','ru':'тёмно-синий ацетат','de':'marineblaues Acetat','cs':'námořnický acetát','pl':'granatowy acetat'}),
 'tortoise':  ('#5a2a1f','acetate', {'ar':'أسيتات سلحفاتي','en':'tortoiseshell acetate','ru':'черепаховый ацетат','de':'Havanna-Acetat','cs':'želvovinový acetát','pl':'acetat szylkretowy'}),
 'olive':     ('#4a5133','acetate', {'ar':'أسيتات زيتوني','en':'olive acetate','ru':'оливковый ацетат','de':'olivfarbenes Acetat','cs':'olivový acetát','pl':'oliwkowy acetat'}),
 'burgundy':  ('#6b2c2c','acetate', {'ar':'أسيتات نبيتي','en':'burgundy acetate','ru':'бордовый ацетат','de':'burgunderrotes Acetat','cs':'bordóový acetát','pl':'bordowy acetat'}),
 'charcoal':  ('#33363a','acetate', {'ar':'أسيتات فحمي','en':'charcoal acetate','ru':'графитовый ацетат','de':'anthrazit Acetat','cs':'antracitový acetát','pl':'antracytowy acetat'}),
 'honey':     ('#a97b3f','acetate', {'ar':'أسيتات عسلي','en':'honey acetate','ru':'медовый ацетат','de':'honigfarbenes Acetat','cs':'medový acetát','pl':'miodowy acetat'}),
 'crystal':   ('#cfd3d0','acetate', {'ar':'أسيتات شفاف','en':'clear acetate','ru':'прозрачный ацетат','de':'klares Acetat','cs':'průhledný acetát','pl':'przezroczysty acetat'}),
 'forest':    ('#2c4a35','acetate', {'ar':'أسيتات أخضر داكن','en':'forest-green acetate','ru':'тёмно-зелёный ацетат','de':'waldgrünes Acetat','cs':'lesní acetát','pl':'leśny acetat'}),
 'maroon':    ('#5a2a2a','acetate', {'ar':'أسيتات عنابي','en':'maroon acetate','ru':'тёмно-красный ацетат','de':'weinrotes Acetat','cs':'vínový acetát','pl':'wiśniowy acetat'}),
 'cream':     ('#e6dcc6','acetate', {'ar':'أسيتات كريمي','en':'cream acetate','ru':'кремовый ацетат','de':'cremefarbenes Acetat','cs':'krémový acetát','pl':'kremowy acetat'}),
 'red':       ('#8e2f3a','acetate', {'ar':'أسيتات أحمر','en':'red acetate','ru':'красный ацетат','de':'rotes Acetat','cs':'červený acetát','pl':'czerwony acetat'}),
 'plum':      ('#5b3550','acetate', {'ar':'أسيتات بنفسجي','en':'plum acetate','ru':'сливовый ацетат','de':'pflaumen Acetat','cs':'švestkový acetát','pl':'śliwkowy acetat'}),
 'teal':      ('#1f4a4d','acetate', {'ar':'أسيتات أزرق مخضر','en':'teal acetate','ru':'бирюзовый ацетат','de':'petrol Acetat','cs':'tyrkysový acetát','pl':'morski acetat'}),
 'blush':     ('#c98f86','acetate', {'ar':'أسيتات وردي فاتح','en':'blush acetate','ru':'розовый ацетат','de':'rosé Acetat','cs':'růžový acetát','pl':'różowy acetat'}),
 'slateblue': ('#3d4a5c','acetate', {'ar':'أسيتات أزرق رمادي','en':'slate-blue acetate','ru':'серо-синий ацетат','de':'schieferblaues Acetat','cs':'břidlicový acetát','pl':'łupkowy acetat'}),
}
TINTS = {
 'green':  ('#1d4a33', {'ar':'أخضر داكن','en':'dark green','ru':'тёмно-зелёные','de':'dunkelgrün','cs':'tmavě zelené','pl':'ciemnozielone'}),
 'grey':   ('#3a3f45', {'ar':'رمادي داكن','en':'dark grey','ru':'тёмно-серые','de':'dunkelgrau','cs':'tmavě šedé','pl':'ciemnoszare'}),
 'brown':  ('#4a3225', {'ar':'بني','en':'brown','ru':'коричневые','de':'braun','cs':'hnědé','pl':'brązowe'}),
 'blue':   ('#20364d', {'ar':'أزرق','en':'blue','ru':'синие','de':'blau','cs':'modré','pl':'niebieskie'}),
 'smoke':  ('#2b2f33', {'ar':'دخاني','en':'smoke','ru':'дымчатые','de':'rauchgrau','cs':'kouřové','pl':'dymne'}),
 'amber':  ('#7a5a3a', {'ar':'عسلي','en':'amber','ru':'янтарные','de':'bernstein','cs':'jantarové','pl':'bursztynowe'}),
 'rose':   ('#8a5a5f', {'ar':'وردي','en':'rose','ru':'розовые','de':'rosé','cs':'růžové','pl':'różowe'}),
 'black':  ('#151517', {'ar':'أسود','en':'black','ru':'чёрные','de':'schwarz','cs':'černé','pl':'czarne'}),
 'silvermir': ('#9aa4ad', {'ar':'فضي عاكس','en':'silver mirrored','ru':'серебристые зеркальные','de':'verspiegelt silber','cs':'stříbrně zrcadlové','pl':'srebrne lustrzane'}, True),
 'goldmir':   ('#a98a3a', {'ar':'ذهبي عاكس','en':'gold mirrored','ru':'золотые зеркальные','de':'verspiegelt gold','cs':'zlatě zrcadlové','pl':'złote lustrzane'}, True),
}
SHAPE_WORD = {
 'round':   {'ar':'مدور','en':'Round','ru':'Круглые','de':'Runde','cs':'Kulaté','pl':'Okrągłe'},
 'square':  {'ar':'مربع','en':'Square','ru':'Квадратные','de':'Eckige','cs':'Hranaté','pl':'Kwadratowe'},
 'cat-eye': {'ar':'عين القطة','en':'Cat-eye','ru':'«Кошачий глаз»','de':'Cat-Eye','cs':'Kočičí','pl':'Kocie'},
}
FRAME_ORDER = ['gold','rosegold','silver','gunmetal','blackmetal','bronze','darkgold','copper','titanium','chrome']
SQ_ORDER = ['black','navy','tortoise','olive','burgundy','charcoal','honey','crystal','forest','slateblue']
CE_ORDER = ['tortoise','maroon','black','cream','red','plum','teal','blush','burgundy','honey']
TINT_ORDER = ['green','grey','brown','blue','smoke','amber','rose','black','silvermir','goldmir']

d = json.load(open('src/data/products.json', encoding='utf-8'))
counts = {'round': 0, 'square': 0, 'cat-eye': 0}
for i, p in enumerate(d['products']):
    shape = p['look'].get('shape', 'round')
    n = counts[shape]; counts[shape] += 1
    fkey = (FRAME_ORDER if shape == 'round' else SQ_ORDER if shape == 'square' else CE_ORDER)[n % 10]
    tkey = TINT_ORDER[(n * 3 + (0 if shape == 'round' else 1 if shape == 'square' else 2)) % 10]
    fhex, finish, fname = FRAMES[fkey]
    tup = TINTS[tkey]
    thex, tname = tup[0], tup[1]
    mirror = len(tup) > 2
    p['look'] = {'shape': shape, 'finish': finish, 'frameColor': fhex, 'lensColor': thex, 'mirror': mirror}
    for lang in ('ar', 'en', 'ru', 'de', 'cs', 'pl'):
        sw, fn, tn = SHAPE_WORD[shape][lang], fname[lang], tname[lang]
        if lang == 'ar':
            p['desc'][lang] = f'نظارة {sw} بإطار {fn} وعدسات {tn}.'
        elif lang == 'en':
            p['desc'][lang] = f'{sw} frame in {fn} with {tn} lenses.'
        elif lang == 'ru':
            p['desc'][lang] = f'Оправа {sw} из {fn} с {tn} линзами.'
        elif lang == 'de':
            p['desc'][lang] = f'{sw} Fassung aus {fn} mit {tn} Gläsern.'
        elif lang == 'cs':
            p['desc'][lang] = f'{sw} obroučka z {fn} s {tn} čočkami.'
        else:
            p['desc'][lang] = f'{sw} oprawa z {fn} z {tn} soczewkami.'
        p['specs']['frame'][lang] = fn
        p['specs']['tint'][lang] = tn
json.dump(d, open('src/data/products.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
for p in d['products']:
    print(p['id'].ljust(24), p['look']['shape'].ljust(8), p['desc']['en'])
