import sys

from pen import BLUE, GRAY, GREEN, ORANGE, PENCIL, YELLOW, INK, render

CRIMSON = "#e0234a"

MONTHLY = 1277
BORROWED = 68154
MONTHS = 77
DAYS = round(MONTHS * 365.25 / 12)
COST_OF_DOLLAR = MONTHLY * MONTHS / BORROWED

FAVORS = [
    ("Organic Chem textbook", 95),
    ("Ride home for break", 60),
    ("Calc II tutor, 3 hours", 75),
]
SAVED_CASH = sum(c for _, c in FAVORS)
SAVED_REPAID = round(SAVED_CASH * COST_OF_DOLLAR)


def money(n):
    return "$" + format(int(round(n)), ",")


def glance(p):
    p.title(
        "How one favor keeps going",
        "Credits are not money. Everyone starts with five, and they only turn into help.",
    )
    steps = [
        ("Post", "Maya needs Calc II\nhelp. 8 credits are\nset aside."),
        ("Claim", 'A classmate taps\n"I got you." Nobody\nelse can take it.'),
        ("Confirm", "Maya confirms it\nhappened. The 8\ncredits move over."),
        ("Again", "Those credits buy\nthe helper their\nown favor next."),
    ]
    x0, y, w, gap = 62, 250, 320, 28
    for i, (name, text) in enumerate(steps):
        x = x0 + i * (w + gap)
        if i == 2:
            p.shade(x + 6, y + 6, w - 12, 368, GREEN, gap=20, opacity=0.16)
        p.box(x, y, w, 380, r=20)
        p.write(x + 26, y + 58, name, 34, bold=True)
        p.number(x + w - 42, y + 44, i + 1)
        p.write(x + 26, y + 150, text, 23, GRAY, fit=w - 50)
        if i < 3:
            p.arrow(x + w + 2, y + 190, x + w + gap - 2, y + 190, head=13)
    p.dashes((62, 730), (1438, 730), (1438, 832), (62, 832), (62, 730))
    p.write(
        750,
        792,
        "The credits are held the whole time, so a promise can't go unpaid and nobody can drain a balance.",
        25,
        anchor="middle",
        fit=1330,
    )
    p.write(60, 930, "Give five, they get five. Ripple never takes a cut.", 34, bold=True)


def one_favor(p):
    p.title(
        "One real favor, from post to confirm",
        "Maya's seeded demo. Real titles and real credit counts from the app.",
    )
    p.box(62, 250, 470, 300, r=20)
    p.write(90, 312, "The need", 30, bold=True, colour=CRIMSON)
    p.write(90, 372, "Calc II midterm review,\n90 minutes", 30, fit=420)
    p.write(90, 486, "Jordan is asking", 24, GRAY)
    p.number(470, 300, 8)
    p.write(494, 318, "credits", 20, GRAY)

    p.arrow(548, 400, 638, 400, head=16)

    p.box(654, 250, 470, 300, r=20)
    p.write(682, 312, "Maya helps", 30, bold=True, colour=GREEN)
    p.write(682, 372, '"I got you."\nJordan confirms.', 30, fit=420)
    p.tick(700, 486, 26, GREEN)
    p.write(740, 498, "help happened", 24, GRAY)

    p.write(60, 628, "Maya's balance", 28, bold=True)
    p.write(70, 760, "12", 84, GRAY, bold=True)
    p.arrow(230, 735, 340, 735, head=18)
    p.write(380, 760, "20", 84, GREEN, bold=True)
    p.write(560, 720, "+8 credits, held until\nJordan confirmed.", 26, GRAY, fit=560)

    p.write(60, 930, "The credits existed the whole time. They only changed hands.", 34, bold=True)


def how_it_runs(p):
    p.title(
        "How Ripple runs",
        "Four worlds you move through, one ledger, and the GradBuddy plan behind Borrow less.",
    )
    worlds = ["Campus\nwalk", "The wall\n(board)", "Loan tower\n(Borrow less)", "Your room\n(profile)"]
    x0, y, w, gap = 62, 240, 320, 28
    for i, name in enumerate(worlds):
        x = x0 + i * (w + gap)
        p.box(x, y, w, 180, BLUE, r=18)
        p.write(x + w / 2, y + 86, name, 30, bold=True, anchor="middle", fit=w - 40)

    p.box(240, 520, 420, 150, r=18)
    p.write(450, 566, "tRPC + Prisma", 30, bold=True, anchor="middle")
    p.write(450, 622, "held credits, needs, offers", 23, GRAY, anchor="middle")

    p.box(840, 520, 420, 150, CRIMSON, r=18)
    p.write(1050, 566, "GradBuddy Plan API", 30, bold=True, anchor="middle", fit=380)
    p.write(1050, 622, "server-side, cached, checked", 23, GRAY, anchor="middle")

    for cx in (400, 660, 900, 1160):
        p.arrow(cx, 424, cx, 516, head=12)

    p.write(60, 930, "The 3D worlds fall back to a plain list if WebGL is off.", 34, bold=True)


def tower(p):
    p.title(
        "A loan you can climb down",
        "The Borrow less page, from the saved GradBuddy plan for Economics at UT Austin.",
    )
    base_x, base_y, bw = 180, 770, 150
    sheets = 22
    sh = 22
    for i in range(sheets):
        yy = base_y - (i + 1) * sh
        p.box(base_x, yy, bw, sh - 4, r=3, w=2)
    p.write(base_x + bw / 2, base_y + 40, "before", 26, bold=True, anchor="middle")
    p.write(base_x + bw + 30, 300, money(BORROWED) + "\nborrowed", 30, bold=True, fit=280)
    p.write(base_x + bw + 30, 420, money(MONTHLY) + " a month\n" + str(MONTHS) + " payments", 24, GRAY, fit=280)

    p.arrow(620, 560, 740, 560, head=18)

    t2x = 840
    lifted = 3
    for i in range(sheets - lifted):
        yy = base_y - (i + 1) * sh
        p.box(t2x, yy, bw, sh - 4, r=3, w=2)
    for i in range(sheets - lifted, sheets):
        yy = base_y - (i + 1) * sh - 40
        p.box(t2x, yy, bw, sh - 4, ORANGE, r=3, w=2)
    p.write(t2x + bw / 2, base_y + 40, "after 3 favors", 26, bold=True, anchor="middle", fit=bw + 90)

    lx = 1090
    p.write(lx, 300, "Favors you didn't buy", 28, bold=True)
    for i, (name, c) in enumerate(FAVORS):
        p.write(lx, 360 + i * 54, name, 24, fit=320)
        p.write(lx + 300, 360 + i * 54, money(c), 24, GRAY)
    p.write(lx, 540, money(SAVED_CASH) + " not borrowed", 26, bold=True, colour=GREEN)
    p.write(lx, 592, "= " + money(SAVED_REPAID) + " not repaid,\nby the last payment", 24, GRAY, fit=340)

    p.write(60, 930, "Ripple writes your aid office a note: the saving is real only if you borrow less.", 32, bold=True)


def thumbnail(p):
    p.title("Ripple", "A campus favor exchange. Credits aren't money.")
    p.robot(180, 300, 1.6, BLUE, "proud")
    p.write(520, 360, "One favor", 80, bold=True)
    p.write(520, 470, "keeps going.", 80, bold=True, colour=CRIMSON)
    nums = [("5", "everyone starts here"), ("0", "dollars, ever"), ("4", "worlds you walk")]
    for i, (n, label) in enumerate(nums):
        x = 180 + i * 430
        p.write(x, 760, n, 120, GRAY, bold=True)
        p.write(x, 830, label, 26, GRAY, fit=380)


render(
    {
        "glance": glance,
        "one-favor": one_favor,
        "how-it-runs": how_it_runs,
        "tower": tower,
        "thumbnail": thumbnail,
    },
    sys.argv[1] if len(sys.argv) > 1 else "docs/pictures",
)
