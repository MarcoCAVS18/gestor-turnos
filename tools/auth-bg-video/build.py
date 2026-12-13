# Builds the HyperFrames compositions for the Landing/auth background video
# (landscape 1920x1080 + portrait 1080x1920). Run through make.sh.
# Seamless 12 s loop: every motion is periodic in the loop length.
import math, os, sys
T = 12
JOBS = [  # name, colour (Orary PREDEFINED_COLORS), shift, amount
  ("Harbour Cafe", "#3B82F6", "07:00 – 15:30", "$204.88"),
  ("Sunny Ridge", "#10B981", "06:00 – 14:00", "$228.80"),
  ("Uber Eats", "#84CC16", "18:00 – 22:30", "$131.40"),
  ("Mango Harvest", "#F97316", "05:30 – 13:30", "$236.00"),
  ("Hostel Reception", "#06B6D4", "15:00 – 23:00", "$212.16"),
  ("Barossa Vineyard", "#8B5CF6", "07:30 – 16:00", "$219.30"),
  ("Bondi Bar", "#EC4899", "19:00 – 02:00", "$285.60"),
  ("Housekeeping", "#F59E0B", "09:00 – 14:00", "$142.50"),
]
CARD_H, GAP, COL_W, COL_GAP = 112, 28, 370, 40

def build(w, h, out):
    diag = math.hypot(w, h)
    grid_w = grid_h = int(diag * 1.1)
    ncols = grid_w // (COL_W + COL_GAP) + 1
    per_set = len(JOBS)
    set_h = per_set * (CARD_H + GAP)
    reps = grid_h // set_h + 2
    cols = []
    for c in range(ncols):
        cards = []
        for r in range(reps * per_set):
            name, color, shift, amount = JOBS[(r + c * 3) % per_set]
            cards.append(f'''<div class="card"><span class="dot" style="background:{color};box-shadow:0 0 18px {color}"></span><div class="txt"><b>{name}</b><i>{shift}</i></div><em style="color:{color}">{amount}</em></div>''')
        cols.append(f'<div class="col" id="col{c}">{"".join(cards)}</div>')
    html = f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={w}, height={h}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: {w}px; height: {h}px; overflow: hidden; background: #1f0718; }}
      #root {{ position: relative; width: 100%; height: 100%; overflow: hidden; font-family: Poppins, sans-serif;
        background: linear-gradient(160deg, #2b0a22 0%, #4c1038 48%, #1d0a2c 100%); }}
      .glow {{ position: absolute; border-radius: 50%; left: 0; top: 0; }}
      #g1 {{ width: {int(diag*.55)}px; height: {int(diag*.55)}px; background: radial-gradient(circle, rgba(236,72,153,.55) 0%, rgba(236,72,153,0) 65%); }}
      #g2 {{ width: {int(diag*.5)}px; height: {int(diag*.5)}px; background: radial-gradient(circle, rgba(139,92,246,.45) 0%, rgba(139,92,246,0) 65%); }}
      #g3 {{ width: {int(diag*.42)}px; height: {int(diag*.42)}px; background: radial-gradient(circle, rgba(249,115,22,.32) 0%, rgba(249,115,22,0) 65%); }}
      #grid {{ position: absolute; left: 50%; top: 50%; width: {grid_w}px; height: {grid_h}px;
        margin-left: -{grid_w//2}px; margin-top: -{grid_h//2}px; display: flex; gap: {COL_GAP}px; justify-content: center; opacity: .34; }}
      .col {{ width: {COL_W}px; flex: none; display: flex; flex-direction: column; gap: {GAP}px; }}
      .card {{ height: {CARD_H}px; flex: none; display: flex; align-items: center; gap: 18px; padding: 0 26px; border-radius: 26px;
        background: rgba(255,255,255,.07); border: 1.5px solid rgba(255,255,255,.10); }}
      .dot {{ width: 14px; height: 14px; border-radius: 50%; flex: none; }}
      .txt {{ flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }}
      .txt b {{ color: rgba(255,255,255,.82); font-size: 21px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }}
      .txt i {{ color: rgba(255,255,255,.45); font-size: 17px; font-style: normal; }}
      .card em {{ font-style: normal; font-weight: 700; font-size: 20px; opacity: .9; }}
      #shade {{ position: absolute; inset: 0; background: radial-gradient(ellipse at center, rgba(20,4,16,0) 30%, rgba(20,4,16,.55) 100%); }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{T}" data-width="{w}" data-height="{h}">
      <div id="g1" class="glow"></div><div id="g2" class="glow"></div><div id="g3" class="glow"></div>
      <div id="tilt" style="position:absolute;inset:0"><div id="grid" data-layout-allow-overflow data-layout-allow-overlap>{"".join(cols)}</div></div>
      <div id="shade"></div>
    </div>
    <script>
      // Everything is a function of p in [0,1): integer frequencies, so frame 0 == frame T.
      const W = {w}, H = {h}, SET = {set_h}, N = {ncols}, TAU = Math.PI * 2;
      const glows = [
        ["#g1", .30, .30, .18, .12, 1, 1, 0.0],
        ["#g2", .72, .62, .16, .14, 1, 2, 1.7],
        ["#g3", .45, .85, .20, .08, 2, 1, 3.1],
      ];
      const sizes = glows.map(([id]) => document.querySelector(id).offsetWidth);
      gsap.set("#tilt", {{ rotation: -9, transformOrigin: "50% 50%" }});
      const state = {{ p: 0 }};
      const draw = () => {{
        const p = state.p;
        glows.forEach(([id, cx, cy, ax, ay, fx, fy, ph], i) => {{
          const s = sizes[i];
          gsap.set(id, {{ x: W * (cx + ax * Math.sin(TAU * fx * p + ph)) - s / 2, y: H * (cy + ay * Math.cos(TAU * fy * p + ph)) - s / 2 }});
        }});
        for (let c = 0; c < N; c++) {{
          const k = c % 2 ? 1 : 2;           // two speeds, both whole sets per loop
          gsap.set("#col" + c, {{ y: -((p * k) % 1) * SET - (c * 53) % SET }});
        }}
      }};
      const tl = gsap.timeline({{ paused: true }});
      tl.to(state, {{ p: 1, duration: {T}, ease: "none", onUpdate: draw }}, 0);
      draw();
      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
'''
    os.makedirs(out, exist_ok=True)
    open(os.path.join(out, "index.html"), "w").write(html)

base = sys.argv[1]
build(1920, 1080, base + "/login-bg")
build(1080, 1920, base + "/login-bg-portrait")
