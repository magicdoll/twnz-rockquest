"""
RockQuest — สร้าง Design Journal PDF
รันด้วย:  python generate_pdf.py
ต้องการ:  pip install reportlab
"""

import os, sys
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import cm, mm
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    HRFlowable, PageBreak, KeepTogether
)
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT

# ──────────────────────────────────────────────
#  1. หา Thai Font จากเครื่อง Windows
#     เรียงตาม: รองรับไทยได้ดีที่สุดก่อน
# ──────────────────────────────────────────────
FONT_DIR = r"C:\Windows\Fonts"

# (regular, bold) — ชื่อ filename ที่รู้จัก
FONT_CANDIDATES = [
    # Thai-specific fonts (ดีที่สุดสำหรับ ReportLab)
    ("THSarabunNew.ttf",         "THSarabunNew Bold.ttf"),
    ("THSarabunNew.ttf",         "THSarabunNewBold.ttf"),
    ("cordia.ttc",               "cordiab.ttc"),
    ("CordiaNew.ttf",            "CordiaNew Bold.ttf"),
    ("angsau.ttf",               "angsaub.ttf"),
    ("AngsanaNew.ttf",           "AngsanaNew Bold.ttf"),
    ("Browallia.ttf",            "BrowalliaNew Bold.ttf"),
    # Leelawadee (Windows 7+) — รองรับไทยได้ดี
    ("leelawad.ttf",             "leelawdb.ttf"),
    ("LeelawadeeUI.ttf",         "LeelawadeeUIBold.ttf"),
    ("LeelawadeeUI.ttf",         "LeelawadeeUI-Bold.ttf"),
    # Microsoft fonts (fallback)
    ("tahoma.ttf",               "tahomabd.ttf"),
    ("arial.ttf",                "arialbd.ttf"),
]

def try_register(path_reg, path_bold):
    """ลองลงทะเบียน font — คืน True ถ้าสำเร็จ"""
    try:
        pdfmetrics.registerFont(TTFont("Thai",     path_reg))
        pdfmetrics.registerFont(TTFont("ThaiBold", path_bold))
        pdfmetrics.registerFontFamily("Thai", normal="Thai", bold="ThaiBold")
        return True
    except Exception:
        return False

def scan_thai_fonts(font_dir):
    """สแกนหา font ที่มีคำว่า TH/thai/cordia/angsana/leelawadee ใน filename"""
    try:
        files = os.listdir(font_dir)
    except Exception:
        return []
    keywords = ["th", "thai", "cordia", "angsana", "leelawadee", "browallia", "sarabun"]
    found = []
    for f in sorted(files):
        fl = f.lower()
        if fl.endswith((".ttf", ".ttc")) and any(k in fl for k in keywords):
            found.append(os.path.join(font_dir, f))
    return found

font_reg = None
font_bold = None

# ลองตามรายชื่อที่รู้จักก่อน
for reg_name, bold_name in FONT_CANDIDATES:
    reg  = os.path.join(FONT_DIR, reg_name)
    bold = os.path.join(FONT_DIR, bold_name)
    if os.path.exists(reg):
        bold_path = bold if os.path.exists(bold) else reg
        if try_register(reg, bold_path):
            font_reg, font_bold = reg, bold_path
            break

# ถ้ายังไม่ได้ ให้สแกนอัตโนมัติ
if font_reg is None:
    for path in scan_thai_fonts(FONT_DIR):
        if try_register(path, path):
            font_reg = font_bold = path
            break

if font_reg is None:
    print("❌ ไม่พบ Thai font ที่รองรับ ReportLab")
    print("   โปรดดาวน์โหลด THSarabunNew จาก:")
    print("   https://www.f0nt.com/release/th-sarabun-new/")
    print("   แล้ววาง .ttf ไว้ใน C:\\Windows\\Fonts\\")
    sys.exit(1)

print(f"✅ ใช้ font: {os.path.basename(font_reg)}")

# ──────────────────────────────────────────────
#  2. สี
# ──────────────────────────────────────────────
C_DARK   = colors.HexColor("#1e1b4b")
C_PURPLE = colors.HexColor("#4c1d95")
C_PINK   = colors.HexColor("#be185d")
C_LIGHT  = colors.HexColor("#f5f3ff")
C_YELLOW = colors.HexColor("#fef9c3")
C_BLUE   = colors.HexColor("#eff6ff")
C_GREEN  = colors.HexColor("#f0fdf4")
C_GREY   = colors.HexColor("#f9fafb")
C_WHITE  = colors.white

# ──────────────────────────────────────────────
#  3. Styles
# ──────────────────────────────────────────────
def S(name, **kw):
    base = kw.pop("base", "Normal")
    defaults = dict(fontName="Thai", fontSize=13, leading=20, spaceAfter=4)
    defaults.update(kw)
    return ParagraphStyle(name, **defaults)

st = {
    "title"   : S("title",    fontName="ThaiBold", fontSize=36, leading=46, textColor=C_WHITE, alignment=TA_CENTER),
    "h1"      : S("h1",       fontName="ThaiBold", fontSize=18, leading=26, textColor=C_WHITE),
    "h2"      : S("h2",       fontName="ThaiBold", fontSize=14, leading=22, textColor=C_PURPLE, spaceAfter=6),
    "body"    : S("body",     fontSize=13, leading=21, textColor=colors.HexColor("#374151")),
    "small"   : S("small",    fontSize=11, leading=17, textColor=colors.HexColor("#6b7280")),
    "label"   : S("label",    fontName="ThaiBold", fontSize=10, leading=15,
                              textColor=colors.HexColor("#7c3aed"), spaceAfter=2),
    "center"  : S("center",   fontSize=13, leading=21, alignment=TA_CENTER),
    "bold"    : S("bold",     fontName="ThaiBold", fontSize=13, leading=21),
    "white"   : S("white",    fontSize=13, leading=21, textColor=C_WHITE),
    "whiteb"  : S("whiteb",   fontName="ThaiBold", fontSize=14, leading=22, textColor=C_WHITE),
    "tbl_hdr" : S("tbl_hdr",  fontName="ThaiBold", fontSize=11, leading=17, textColor=C_WHITE, alignment=TA_CENTER),
    "tbl_cell": S("tbl_cell", fontSize=11, leading=17, textColor=colors.HexColor("#374151")),
    "num_lbl" : S("num_lbl",  fontName="ThaiBold", fontSize=14, leading=19, textColor=C_WHITE, alignment=TA_CENTER),
    "cover_sub": S("cover_sub", fontSize=15, leading=23, textColor=colors.HexColor("#e9d5ff"), alignment=TA_CENTER),
    "cover_desc": S("cover_desc", fontSize=12, leading=20, textColor=colors.HexColor("#c4b5fd"), alignment=TA_CENTER),
}

W, H = A4   # 595 x 842 pt
BODY_W = W - 4*cm

# ──────────────────────────────────────────────
#  4. Helper flowables
# ──────────────────────────────────────────────
def sp(n=6): return Spacer(1, n)

def chapter_header(num_th, title):
    data = [[
        Paragraph(f"บทที่ {num_th}", st["label"]),
        Paragraph(title, st["h1"]),
    ]]
    t = Table(data, colWidths=[1.8*cm, BODY_W - 1.8*cm])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0,0),(-1,-1), C_DARK),
        ("ROWBACKGROUNDS", (0,0),(-1,-1), [C_DARK]),
        ("TOPPADDING",    (0,0),(-1,-1), 10),
        ("BOTTOMPADDING", (0,0),(-1,-1), 10),
        ("LEFTPADDING",   (0,0),(-1,-1), 14),
        ("RIGHTPADDING",  (0,0),(-1,-1), 14),
        ("ROUNDEDCORNERS",(0,0),(-1,-1), [10]),
        ("VALIGN",        (0,0),(-1,-1), "MIDDLE"),
    ]))
    return [t, sp(14)]

def section_title(txt):
    return [
        Paragraph(txt, st["h2"]),
        HRFlowable(width=BODY_W, thickness=1.5, color=colors.HexColor("#e9d5ff"), spaceAfter=8),
    ]

def colored_box(text, bg, border_left=None, text_style="body"):
    style = TableStyle([
        ("BACKGROUND",    (0,0),(-1,-1), bg),
        ("TOPPADDING",    (0,0),(-1,-1), 10),
        ("BOTTOMPADDING", (0,0),(-1,-1), 10),
        ("LEFTPADDING",   (0,0),(-1,-1), 14),
        ("RIGHTPADDING",  (0,0),(-1,-1), 10),
        ("ROUNDEDCORNERS",(0,0),(-1,-1), [8]),
    ])
    if border_left:
        style.add("LINEAFTER",  (0,0),(0,-1), 4, border_left)  # fake left border with LINEBEFORE
        style.add("LINEBEFORE", (0,0),(0,-1), 4, border_left)
    t = Table([[Paragraph(text, st[text_style])]], colWidths=[BODY_W])
    t.setStyle(style)
    return [t, sp(8)]

def info_box(text):    return colored_box(text, colors.HexColor("#eff6ff"))
def success_box(text): return colored_box(text, colors.HexColor("#f0fdf4"))
def warning_box(text): return colored_box(text, C_YELLOW)
def change_box(text):  return colored_box(text, colors.HexColor("#fdf2f8"))

def bubble(who, text, is_user=True):
    bg = colors.HexColor("#eff6ff") if is_user else colors.HexColor("#f5f3ff")
    label_col = colors.HexColor("#1d4ed8") if is_user else colors.HexColor("#6d28d9")
    pad_l = 0 if is_user else 40
    pad_r = 40 if is_user else 0
    lbl = ParagraphStyle("lbl_tmp", fontName="ThaiBold", fontSize=11, leading=16,
                          textColor=label_col)
    data = [[Paragraph(who, lbl)], [Paragraph(text, st["body"])]]
    t = Table(data, colWidths=[BODY_W - pad_l - pad_r])
    t.setStyle(TableStyle([
        ("BACKGROUND",    (0,0),(-1,-1), bg),
        ("TOPPADDING",    (0,0),(-1,-1), 8),
        ("BOTTOMPADDING", (0,0),(-1,-1), 8),
        ("LEFTPADDING",   (0,0),(-1,-1), 12),
        ("RIGHTPADDING",  (0,0),(-1,-1), 12),
        ("ROUNDEDCORNERS",(0,0),(-1,-1), [10]),
    ]))
    if is_user:
        wrapper = Table([[t, ""]], colWidths=[BODY_W - pad_r, pad_r])
    else:
        wrapper = Table([["", t]], colWidths=[pad_l, BODY_W - pad_l])
    wrapper.setStyle(TableStyle([("TOPPADDING",(0,0),(-1,-1),0),("BOTTOMPADDING",(0,0),(-1,-1),0),
                                  ("LEFTPADDING",(0,0),(-1,-1),0),("RIGHTPADDING",(0,0),(-1,-1),0)]))
    return [wrapper, sp(8)]

def simple_table(headers, rows):
    data = [[Paragraph(h, st["tbl_hdr"]) for h in headers]]
    for r in rows:
        data.append([Paragraph(str(c), st["tbl_cell"]) for c in r])
    col_w = BODY_W / len(headers)
    t = Table(data, colWidths=[col_w]*len(headers), repeatRows=1)
    style = [
        ("BACKGROUND",    (0,0),(-1,0),  C_DARK),
        ("ROWBACKGROUNDS",(0,1),(-1,-1), [C_WHITE, C_GREY]),
        ("TOPPADDING",    (0,0),(-1,-1), 7),
        ("BOTTOMPADDING", (0,0),(-1,-1), 7),
        ("LEFTPADDING",   (0,0),(-1,-1), 10),
        ("RIGHTPADDING",  (0,0),(-1,-1), 10),
        ("GRID",          (0,0),(-1,-1), 0.5, colors.HexColor("#e5e7eb")),
        ("VALIGN",        (0,0),(-1,-1), "MIDDLE"),
    ]
    t.setStyle(TableStyle(style))
    return [t, sp(10)]

def timeline_item(num, title, desc):
    dot_style = ParagraphStyle("dot", fontName="ThaiBold", fontSize=13, leading=17,
                                textColor=C_WHITE, alignment=TA_CENTER)
    dot = Table([[Paragraph(str(num), dot_style)]], colWidths=[0.8*cm], rowHeights=[0.8*cm])
    dot.setStyle(TableStyle([
        ("BACKGROUND",(0,0),(-1,-1), C_PURPLE),
        ("TOPPADDING",(0,0),(-1,-1),4),("BOTTOMPADDING",(0,0),(-1,-1),4),
        ("LEFTPADDING",(0,0),(-1,-1),0),("RIGHTPADDING",(0,0),(-1,-1),0),
        ("ROUNDEDCORNERS",(0,0),(-1,-1),[12]),
    ]))
    content_data = [
        [Paragraph(title, st["bold"])],
        [Paragraph(desc,  st["small"])],
    ]
    content = Table(content_data, colWidths=[BODY_W - 1.4*cm])
    content.setStyle(TableStyle([
        ("TOPPADDING",(0,0),(-1,-1),0),("BOTTOMPADDING",(0,0),(-1,-1),2),
        ("LEFTPADDING",(0,0),(-1,-1),0),("RIGHTPADDING",(0,0),(-1,-1),0),
    ]))
    row = Table([[dot, content]], colWidths=[1.0*cm, BODY_W - 1.0*cm])
    row.setStyle(TableStyle([
        ("TOPPADDING",(0,0),(-1,-1),4),("BOTTOMPADDING",(0,0),(-1,-1),4),
        ("LEFTPADDING",(0,0),(-1,-1),0),("RIGHTPADDING",(0,0),(-1,-1),6),
        ("VALIGN",(0,0),(-1,-1),"TOP"),
    ]))
    return [row, sp(4)]

# ──────────────────────────────────────────────
#  5. Cover Page
# ──────────────────────────────────────────────
def make_cover():
    elems = []

    # Dark gradient header block
    cover_data = [
        [Paragraph("Project Design Journal", st["label"])],
        [Paragraph("RockQuest\nนักสำรวจหินน้อย", st["title"])],
        [sp(8)],
        [Paragraph("บันทึกกระบวนการออกแบบและพัฒนาระบบ", st["cover_sub"])],
        [Paragraph("เอกสารนี้บันทึกการสนทนา ความคิด การตัดสินใจ และการปรับเปลี่ยนแบบทั้งหมด\nตั้งแต่จุดเริ่มต้นจนได้โปรเจคเว็บเกมการศึกษาสำหรับนักเรียน ป.1", st["cover_desc"])],
    ]
    cover_tbl = Table(cover_data, colWidths=[BODY_W])
    cover_tbl.setStyle(TableStyle([
        ("BACKGROUND",    (0,0),(-1,-1), C_DARK),
        ("TOPPADDING",    (0,0),(-1,-1), 14),
        ("BOTTOMPADDING", (0,0),(-1,-1), 14),
        ("LEFTPADDING",   (0,0),(-1,-1), 24),
        ("RIGHTPADDING",  (0,0),(-1,-1), 24),
        ("ROUNDEDCORNERS",(0,0),(-1,-1), [14]),
    ]))
    elems += [cover_tbl, sp(24)]

    # Stats row
    stats = [("15+","รอบการคุย"), ("8","การปรับแบบ"), ("3","Mini-games"), ("6","การ์ดสะสม")]
    stat_cells = []
    for num, lbl in stats:
        cell_data = [
            [Paragraph(num, ParagraphStyle("sn", fontName="ThaiBold", fontSize=26, leading=32,
                                           textColor=C_DARK, alignment=TA_CENTER))],
            [Paragraph(lbl, ParagraphStyle("sl", fontSize=12, leading=17,
                                           textColor=colors.HexColor("#6b7280"), alignment=TA_CENTER))],
        ]
        cell = Table(cell_data, colWidths=[(BODY_W/4)-6])
        cell.setStyle(TableStyle([
            ("BACKGROUND",    (0,0),(-1,-1), colors.HexColor("#f5f3ff")),
            ("TOPPADDING",    (0,0),(-1,-1), 12),
            ("BOTTOMPADDING", (0,0),(-1,-1), 12),
            ("LEFTPADDING",   (0,0),(-1,-1), 6),
            ("RIGHTPADDING",  (0,0),(-1,-1), 6),
            ("BOX",           (0,0),(-1,-1), 1, colors.HexColor("#e9d5ff")),
            ("ROUNDEDCORNERS",(0,0),(-1,-1), [10]),
        ]))
        stat_cells.append(cell)
    stats_row = Table([stat_cells], colWidths=[(BODY_W/4)-4]*4,
                      hAlign="CENTER")
    stats_row.setStyle(TableStyle([("TOPPADDING",(0,0),(-1,-1),0),("BOTTOMPADDING",(0,0),(-1,-1),0),
                                    ("LEFTPADDING",(0,0),(-1,-1),3),("RIGHTPADDING",(0,0),(-1,-1),3)]))
    elems += [stats_row, sp(24)]

    # Footer info
    footer_data = [[Paragraph(
        "React 18 + Vite  ·  Node.js Express  ·  MySQL 8  ·  Docker\n"
        "วิชาวิทยาศาสตร์และเทคโนโลยี ชั้นประถมศึกษาปีที่ 1  หน่วยที่ 7: หินในธรรมชาติ",
        ParagraphStyle("ft", fontSize=11, leading=18, textColor=colors.HexColor("#9ca3af"),
                        alignment=TA_CENTER)
    )]]
    ft = Table(footer_data, colWidths=[BODY_W])
    ft.setStyle(TableStyle([
        ("TOPPADDING",(0,0),(-1,-1),14),("BOTTOMPADDING",(0,0),(-1,-1),14),
        ("LEFTPADDING",(0,0),(-1,-1),20),("RIGHTPADDING",(0,0),(-1,-1),20),
        ("BOX",(0,0),(-1,-1),1,colors.HexColor("#e9d5ff")),
        ("ROUNDEDCORNERS",(0,0),(-1,-1),[10]),
    ]))
    elems += [ft, PageBreak()]
    return elems

# ──────────────────────────────────────────────
#  6. Content Pages
# ──────────────────────────────────────────────
def page_1():
    e = []
    e += chapter_header("1", "จุดเริ่มต้น — วิเคราะห์หนังสือเรียน")
    e += section_title("🎯 โจทย์เริ่มต้น")
    e += bubble("👤 Aiw (ผู้พัฒนา)",
                "สวัสดี ใน folder นี้เราจะมีไฟล์ PDF หนังสือเรียนวิทยาศาสตร์ ชั้นประถม 1 "
                "อยากเอามาทำเว็บเกมสื่อการเรียนรู้ด้วย ReactJS+Vite+Bootstrap, NodeJS Express, MySQL+Docker "
                "อยากทำเรื่องหินในบทเรียนใน PDF")
    e += info_box("📖 หนังสือเรียนที่ใช้: E-Book TBSBSci P.1.pdf (162 MB, 196 หน้า)\n"
                  "วิชาวิทยาศาสตร์และเทคโนโลยี ชั้นประถมศึกษาปีที่ 1 สำนักพิมพ์ ThaiBooks")
    e += section_title("🔍 การวิเคราะห์เนื้อหา PDF")
    e += [Paragraph("ไฟล์ PDF มีขนาดใหญ่เกินกว่าจะอ่านตรง จึงใช้ PyMuPDF ดึงข้อความออกมาทีละหน้า "
                     "ได้ข้อความ 3,118 บรรทัด ซึ่งต้องบันทึกลงไฟล์ก่อนวิเคราะห์", st["body"]), sp(6)]
    e += success_box(
        "✅ เนื้อหาที่พบใน Unit 7 'หินในธรรมชาติ' (หน้า 135–151)\n"
        "หินที่กล่าวถึง: หินพัมมิซ, หินดินดาน, หินอ่อน (3 ชนิด)\n"
        "คุณสมบัติที่สอน: สี, ลวดลาย, เนื้อหิน, ความแข็ง\n"
        "กิจกรรม 7.1: เก็บและจัดหมวดหมู่หิน\n"
        "กิจกรรม 7.2: ศึกษาลักษณะหิน + ทดสอบความแข็งด้วยเหรียญ")
    e += section_title("➕ เพิ่มหินจากภายนอก")
    e += [Paragraph("หินในหนังสือมีเพียง 3 ชนิด เพื่อให้เกมมีความหลากหลาย จึงเพิ่มอีก 2 ชนิดที่พบในไทย", st["body"]), sp(6)]
    e += simple_table(["ชนิดหิน","ภาษาอังกฤษ","ที่มา"],
        [["🌋 หินพัมมิซ","Pumice","หนังสือเรียน"],
         ["🏔️ หินดินดาน","Shale","หนังสือเรียน"],
         ["🏛️ หินอ่อน","Marble","หนังสือเรียน"],
         ["🌊 กรวด","Gravel","เพิ่มเติม"],
         ["🏗️ หินแกรนิต","Granite","เพิ่มเติม"]])
    e += warning_box("💡 เหตุผล: 5 ชนิดครอบคลุมทั้งหินอ่อน-แข็ง, เนื้อละเอียด-หยาบ และสีที่แตกต่างกัน เหมาะกับการออกแบบเกมที่มีความหลากหลาย")
    e += [PageBreak()]
    return e

def page_2():
    e = []
    e += chapter_header("2", "Tech Stack และ Architecture")
    e += section_title("🛠️ เทคโนโลยีที่เลือก")
    e += simple_table(["Layer","Technology","เหตุผล"],[
        ["Frontend","React 18 + Vite + Bootstrap 5","Component-based, build เร็ว, UI ready-made"],
        ["State","Context API (AppContext)","ไม่ซับซ้อน เหมาะกับ scope เล็ก"],
        ["HTTP","Axios","Interceptors, async/await สะดวก"],
        ["Drag & Drop","@dnd-kit/core","Touch-friendly สำหรับ iPad"],
        ["Backend","Node.js + Express.js","JavaScript ทั้ง stack, REST API ง่าย"],
        ["Database","MySQL 8 via Docker","Relational เหมาะกับ progress tracking"],
    ])
    e += section_title("📱 Target Platform")
    e += info_box(
        "iPad Landscape (1024x768+) · Auto fullscreen เมื่อเข้าแอป · Touch-first interface\n"
        "สีชมพู-ม่วง สดใส เหมาะกับเด็ก ป.1 · ตัวหนังสือใหญ่ กดง่าย")
    e += section_title("🗄️ Database — 4 ตาราง")
    e += info_box(
        "students — ข้อมูลนักเรียน (student_id, name)\n"
        "rock_types — ข้อมูลหิน 5+1 ชนิด (slug, name_th, name_en, color, pattern, texture, hardness, uses)\n"
        "game_sessions — ผลการเล่นแต่ละครั้ง (student_id, rock_type_id, game_number, stars, score)\n"
        "student_cards — การ์ดที่สะสม (student_id, rock_type_id, card_level 0-4)")
    e += warning_box("💡 Key Design: ใช้รหัสนักเรียน (VARCHAR) แทน email/password เพราะนักเรียน ป.1 ยังไม่มีอีเมล และครูเป็นคนกำหนดรหัสให้")
    e += [PageBreak()]
    return e

def page_3():
    e = []
    e += chapter_header("3", "วิวัฒนาการการออกแบบเกม")
    e += section_title("🔄 รุ่นแรก: 5 Mini-Games เชิงเส้น (A→B→C→D→E)")
    e += bubble("👤 Aiw","Mini-game C เล่นยังไง? เราชอบ Mini-game B และอยากรู้ว่ากิจกรรม 7.2 มันอยู่ใน mini game ด้วยมั้ย")
    e += change_box("❌ ปัญหา: Game C เดิมคือ 'แสดงรูปหิน → ถามสี' ง่ายเกินไป เด็กแค่มองรูปก็ตอบได้ ไม่มี learning value")
    e += bubble("🤖 Claude","ปรับ Game C ใหม่: 'แสดงชื่อหินเท่านั้น → เลือกสีจากความจำ' เด็กต้องจำจาก Game ก่อนหน้าจึงจะตอบได้", is_user=False)
    e += section_title("🔄 รุ่นสอง: Prerequisite Chain")
    e += bubble("👤 Aiw","มันจะเป็นแบบนี้มั้ย: Level 1: A→B→C→D→E การจะปลดล็อกด่านถัดไปต้องเล่นด่านก่อนหน้าได้ 1 ดาว และการจะปลดล็อก Level ถัดไปต้องได้ครบ 3 ดาวทุกด่าน")
    e += bubble("👤 Aiw","แสดงว่า Level 2 และ 3 มันจะไม่ได้การ์ดหรอ?")
    e += change_box("🔧 การปรับ: ระบบการ์ดถูกออกแบบใหม่ให้มี 4 ระดับที่อัปเกรดได้ตามความก้าวหน้า ไม่ใช่ได้ใบเดียว")
    e += section_title("✅ รุ่น Final: Non-Linear + 3 Games/หิน")
    e += bubble("👤 Aiw","เอาใหม่เลย สมมุติเรามีหินทั้งหมด 5 ชนิด ตอนเริ่มเกมมีให้เลือกเลยว่าอยากเล่นหินไหน แต่ละหินมี 3 เกม เกม 2 ต้อง Game 1 ≥1 ดาว เกม 3 ต้อง Game 2 ≥1 ดาว และกระเป๋ามี 6 ช่อง ช่องที่ 6 เป็น 🔒 มองเห็นตั้งแต่วันแรก")
    e += success_box("✅ รูปแบบ Final ที่ใช้จริง:\n"
                     "• ผู้เล่นเลือกหินใดก็ได้ใน 5 ชนิด (non-linear)\n"
                     "• แต่ละหินมี 3 เกมที่ unlock ตามลำดับ\n"
                     "• กระเป๋าหิน 6 ช่อง (5 หิน + 1 ลึกลับ) มองเห็นตั้งแต่วันแรก\n"
                     "• ช่องที่ 6 แสดง 🔒 เพื่อกระตุ้น Curiosity")
    e += [PageBreak()]
    return e

def page_4():
    e = []
    e += chapter_header("4", "รายละเอียด Mini-Games ทั้ง 3")
    e += section_title("Game 1: สำรวจหิน (Explorer)")
    e += [Paragraph("แรงบันดาลใจจากกิจกรรม 7.1 'เก็บและสังเกตหิน' ผู้เล่นลากแว่นขยายบนรูปหินเพื่อค้นพบคุณสมบัติ", st["body"]), sp(6)]
    e += info_box("กลไก: ลาก (drag) แว่นขยายบนหิน → hover ใกล้จุด 4 จุด (สี/ลวดลาย/เนื้อหิน/ความแข็ง) → คำถามปรากฏ → เลือกคำตอบ → ต้องค้นพบครบ 4 จุดก่อนส่ง")
    e += [Paragraph("คำนวณดาว: 4/4 ถูก = 3 ดาว  |  3/4 = 2 ดาว  |  1-2/4 = 1 ดาว", st["small"]), sp(10)]

    e += section_title("Game 2: จำลักษณะ (Memory)")
    e += [Paragraph("ผู้เล่นต้องจำลักษณะของหินจาก Game 1 โดยไม่มีรูปช่วย มีนับถอยหลัง 20 วินาทีต่อข้อ", st["body"]), sp(6)]
    e += info_box("กลไก: 6 คำถาม (สี, ลวดลาย, เนื้อหิน, ความแข็ง, ประโยชน์, ผลขูดเหรียญ) | หมดเวลา = ผิดอัตโนมัติ | Progress dots แสดง 6 ข้อ")
    e += [Paragraph("คำนวณดาว: 6/6 ทันเวลา = 3 ดาว  |  4+ = 2 ดาว  |  2+ = 1 ดาว", st["small"]), sp(10)]

    e += section_title("Game 3: ทดสอบและใช้งาน (Test)")
    e += [Paragraph("แรงบันดาลใจจากกิจกรรม 7.2 'ทดสอบความแข็งด้วยเหรียญ 1 บาท' ผู้เล่นลากเหรียญขูดหิน", st["body"]), sp(6)]
    e += info_box("กลไก 3 ส่วน:\n"
                  "ส่วน A: ลากเหรียญขูดบนหิน → SVG path แสดงรอยขูด\n"
                  "ส่วน B: ตอบว่าหินแข็งหรืออ่อน (อิงจากรอยที่เห็น)\n"
                  "ส่วน C: เลือกประโยชน์หลักของหิน (4 ตัวเลือก)")
    e += warning_box("💡 เชื่อมโยงหลักสูตร: กิจกรรม 7.2 สอนเรื่องการใช้เหรียญทดสอบความแข็ง Game 3 จึงนำมาทำเป็น interactive mechanic โดยตรง")
    e += [Paragraph("คำนวณดาว: ไม่ผิดเลย = 3 ดาว  |  ผิด ≤2 = 2 ดาว  |  ผิดมากกว่า = 1 ดาว", st["small"]), sp(10)]

    e += section_title("Mystery Game: หินลึกลับ")
    e += warning_box("เงื่อนไข Unlock: หิน 5 ชนิดต้องมีการ์ดระดับ 'แรร์' (ดาวครบ 9) ครบทุกใบ\nเล่น 3 รอบพิเศษ → ปลดล็อกการ์ดลึกลับ Level 4 | เล่นซ้ำได้หลังปลดล็อก")
    e += [PageBreak()]
    return e

def page_5():
    e = []
    e += chapter_header("5", "วิวัฒนาการระบบการ์ดสะสม")
    e += section_title("รุ่นแรก: 15 ช่อง (3 Level × 5 หิน)")
    e += change_box("❌ ปัญหา: Tor บอกว่าดูซับซ้อนเกินไป เด็ก ป.1 จะงง กระเป๋า 15 ช่องดูเยอะมาก")
    e += section_title("รุ่นสอง: 5 ช่อง + ระดับอัปเกรด (5 ระดับ)")
    e += simple_table(["Level","ชื่อ","เงื่อนไขเดิม"],[
        ["0","ว่าง","ยังไม่เล่น"],["1","ธรรมดา","เล่นครั้งแรก"],
        ["2","สำรวจ","ดาวรวม ≥3"],["3","ผู้เชี่ยวชาญ","ดาวรวม ≥6"],["4","แรร์","ดาวครบ 9"],
    ])
    e += section_title("✅ รุ่น Final: 4 ระดับ + ลึกลับ")
    e += bubble("👤 Aiw","อยากให้มีแค่ 4 ระดับ: ธรรมดา → ดีขึ้นมาหน่อย → แรร์ → ระดับของการ์ดใบที่ 6 ระบบลึกลับ")
    e += simple_table(["Level","ชื่อ","เงื่อนไข","หมายเหตุ"],[
        ["1","ธรรมดา","ดาวรวม ≥1","เริ่มเล่นครั้งแรก"],
        ["2","สำรวจ","ดาวรวม ≥6 และมีเกมที่ได้ 3 ดาว","ฝึกฝนแล้ว"],
        ["3","แรร์","ดาวครบ 9 (3 ดาวทั้ง 3 เกม)","Perfect score"],
        ["4","ลึกลับ","เล่น Mystery Game สำเร็จ","การ์ดใบที่ 6 เท่านั้น"],
    ])
    e += warning_box("💡 Design Insight: ช่อง 6 แสดง 🔒 ตั้งแต่วันแรก ทำหน้าที่เป็น 'hook' ให้เด็กอยากรู้ว่าข้างในคืออะไร กระตุ้น retention ได้มาก")
    e += [PageBreak()]
    return e

def page_6():
    e = []
    e += chapter_header("6", "หินลึกลับ — การ์ดใบสุดท้าย")
    e += section_title("วิวัฒนาการแนวคิดหินลึกลับ")
    e += timeline_item(1, "ไอเดียแรก: รวม 5 หิน", "การ์ดใบที่ 6 แสดงภาพ mosaic รวมหินทั้ง 5 ชนิดเป็นสัญลักษณ์ความสำเร็จ")
    e += timeline_item(2, "Aiw ปฏิเสธ", "เราจะไม่เอาหินรวมกันละ อยากให้เป็นหินจริงๆ ที่เด็กไม่เคยเห็น สวยงาม หายาก จะอยู่ต่างโลกก็ได้")
    e += timeline_item(3, "ค้นหา 5 ผู้สมัคร", "ลาบราดอไรต์, มอลดาไวต์, แอมโมไลต์, ยูเพอร์ไลต์, บิสมัทคริสตัล")
    e += timeline_item(4, "แนะนำ: ลาบราดอไรต์", "ปรากฏการณ์แสง labradorescence — ดูธรรมดาจนกว่าจะหมุน แล้ววาบสีน้ำเงิน-เขียว-ทองสุดตระการตา")
    e += [sp(8)]
    e += section_title("เปรียบเทียบ 5 ผู้สมัคร")
    e += simple_table(["#","ชื่อหิน","จุดเด่น","ความแข็ง"],[
        ["1 (แนะนำ)","ลาบราดอไรต์","ปรากฏการณ์แสงสายรุ้ง labradorescence","Mohs 6–6.5"],
        ["2","มอลดาไวต์","หินอุกกาบาตจากนอกโลก สีเขียวโปร่งแสง","Mohs 5.5"],
        ["3","แอมโมไลต์","ฟอสซิลหอยอายุ 66+ ล้านปี สีรุ้ง","Mohs 4.5–5.5"],
        ["4","ยูเพอร์ไลต์","เรืองแสงสีส้มใต้แสง UV","Mohs 5–6"],
        ["5","บิสมัทคริสตัล","ผลึกขั้นบันไดสีรุ้ง sci-fi","Mohs 2–2.5"],
    ])
    e += info_box("ลาบราดอไรต์ (Labradorite) — ผู้แนะนำ\n"
                  "สี: เทาเงิน → วาบน้ำเงิน/เขียว/ทองเมื่อหมุน  |  เนื้อหิน: เรียบมัน\n"
                  "ความแข็ง: Mohs 6–6.5  |  แหล่ง: แคนาดา, ฟินแลนด์, มาดากัสการ์\n"
                  "เหมาะสุดเพราะ: สร้างความประหลาดใจและความประทับใจสูงสุดในเด็ก")
    e += [PageBreak()]
    return e

def page_7():
    e = []
    e += chapter_header("7", "สรุปการตัดสินใจสำคัญ 8 ข้อ")
    e += timeline_item(1,"เพิ่มหินจาก 3 → 5 ชนิด","หนังสือมีแค่ 3 ชนิด เพิ่ม กรวด + หินแกรนิต เพื่อความหลากหลายและ progression ในเกม")
    e += timeline_item(2,"ปรับ Game C ให้มี Learning Value จริง","เปลี่ยนจาก 'ดูรูป → เลือกสี' เป็น 'ดูชื่อเท่านั้น → เลือกสีจากความจำ'")
    e += timeline_item(3,"ลด 5 เกมเชิงเส้น → 3 เกมต่อหิน (Non-linear)","ผู้เล่นเลือกหินได้เสรี รู้สึกมีอิสระ กลับมาเล่นซ้ำได้หลายรูปแบบ")
    e += timeline_item(4,"ลดช่องการ์ดจาก 15 → 6 ช่อง","15 ช่องซับซ้อนสำหรับเด็ก ป.1 ปรับเป็น 1 การ์ด/หิน + อัปเกรดระดับ + 1 ช่องลึกลับ")
    e += timeline_item(5,"ลดระดับการ์ดจาก 5 → 4 ระดับ","ตัดระดับกลางออก: ธรรมดา → สำรวจ → แรร์ → ลึกลับ")
    e += timeline_item(6,"ช่อง 🔒 มองเห็นตั้งแต่วันแรก","สร้าง FOMO กระตุ้นให้เด็กอยาก perfect score เพื่อเปิดช่องลึกลับ")
    e += timeline_item(7,"เปลี่ยนหินลึกลับจาก 'รวม 5 หิน' → หินหายากจริงๆ","ลาบราดอไรต์มีปรากฏการณ์แสงพิเศษที่เด็กไม่เคยเห็น สร้างความประทับใจสูงกว่ามาก")
    e += timeline_item(8,"ใช้ CSS Placeholder แทนรูปจริง","พัฒนาระบบได้ก่อนโดยไม่ต้องรอรูป สลับรูปจริงได้ง่ายผ่าน RockPlaceholder.jsx")
    e += [PageBreak()]
    return e

def page_8():
    e = []
    e += chapter_header("8", "ระบบ Final — ภาพรวมสมบูรณ์")
    e += section_title("สิ่งที่สร้างขึ้นมาทั้งหมด")
    e += simple_table(["Frontend (React + Vite)","Backend + Database"],[
        ["7 Pages (Login, Register, Home, Rock Detail, Game, Result, Mystery)",
         "Express server (Port 4000) + 4 Route groups"],
        ["4 Game Components (Explorer, Memory, Test, Mystery)",
         "MySQL 8 via Docker + 4 Tables"],
        ["Pocket Modal (6 card slots) + RockPlaceholder system",
         "Seed data หิน 5 ชนิดพร้อมข้อมูลครบ + docker-compose.yml"],
        ["AppContext (global state) + 4 Service files",
         "4 Controllers + errorHandler middleware"],
    ])
    e += section_title("User Journey สมบูรณ์")
    e += info_box("Login/Register → เลือกหินใดก็ได้ → เล่น Game 1 (แว่นขยาย) → Game 2 (จำลักษณะ) → "
                  "Game 3 (ขูดเหรียญ) → ได้การ์ดและดาว → ทำซ้ำจนครบ 5 หิน → แรร์ครบ → "
                  "Mystery Game ปลดล็อก → ได้การ์ดลาบราดอไรต์")
    e += section_title("เชื่อมโยงกับหลักสูตร")
    e += simple_table(["กิจกรรมในหนังสือ","Mini-game ที่สอดคล้อง"],[
        ["กิจกรรม 7.1: เก็บและสังเกตหิน (สี/ลวดลาย/เนื้อหิน/ความแข็ง)","Game 1: สำรวจหิน (ลากแว่นขยาย)"],
        ["—","Game 2: จำลักษณะ (ทดสอบความจำ ไม่มีรูปช่วย)"],
        ["กิจกรรม 7.2: ทดสอบความแข็งด้วยเหรียญ 1 บาท","Game 3: ลากเหรียญขูดหิน"],
    ])
    e += section_title("สิ่งที่ทำได้ต่อไป")
    e += success_box(
        "• Generate รูปหิน 5+1 ชนิดจาก Canva (400×400px PNG transparent)\n"
        "• เปลี่ยน Placeholder เป็นรูปจริงใน RockPlaceholder.jsx\n"
        "• ทดสอบบน iPad จริง (Safari Fullscreen)\n"
        "• เพิ่ม Sound effects และ Animation\n"
        "• Teacher Dashboard ดู progress ทั้งห้อง")
    return e

# ──────────────────────────────────────────────
#  7. Build PDF
# ──────────────────────────────────────────────
OUT = os.path.join(os.path.dirname(__file__), "RockQuest_DesignJournal.pdf")

doc = SimpleDocTemplate(
    OUT,
    pagesize=A4,
    leftMargin=2*cm, rightMargin=2*cm,
    topMargin=2*cm,  bottomMargin=2*cm,
    title="RockQuest — Design Journal",
    author="Tor",
)

story = []
story += make_cover()
story += page_1()
story += page_2()
story += page_3()
story += page_4()
story += page_5()
story += page_6()
story += page_7()
story += page_8()

doc.build(story)
print(f"\n✅ สร้าง PDF สำเร็จ: {OUT}")
print(f"   ขนาด: {os.path.getsize(OUT)/1024:.1f} KB")
