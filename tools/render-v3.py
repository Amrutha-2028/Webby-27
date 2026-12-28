# Makes the pictures in v3/img from the 3D models in v3/js/models.js.
# Needs: pip install playwright pillow, playwright install chromium. Run: python3 tools/render-v3.py
import base64, io, pathlib
from playwright.sync_api import sync_playwright
from PIL import Image
V3 = pathlib.Path(__file__).resolve().parent.parent / "v3"
GOAT = "(()=>{const g=M.goat('%s');const o=new THREE.Group();g.position.set(0,-1.75,-.2);g.userData.head.rotation.y=-.22;o.add(g);return o})()"
PEAK = "(()=>{const o=new THREE.Group(),g=M.goat('idle');g.rotation.y=.62;g.userData.head.rotation.y=-.4;o.add(g,M.crag());o.position.y=-.35;return o})()"
# name: (model, tilt x, turn y, camera distance, picture size)
SHOTS = {f"goat-{m}": (GOAT % m, .06, .62, 8, 640) for m in ("idle", "glad", "wow", "nap")} | {
    "peak": (PEAK, .1, 0, 12.6, 1100), "cloud": ("M.cloud()", .1, -.2, 7, 560), "boulder": ("M.boulder()", .3, .4, 5, 420),
    "unit-1": ("M.network()", .12, -.35, 8, 800), "unit-2": ("M.feed()", .06, -.5, 7.6, 800), "unit-3": ("M.remix()", .08, -.3, 7.6, 800), "unit-4": ("M.lock()", .1, -.42, 7, 800), "unit-5": ("M.blocks()", .22, .3, 8, 800)}
JS = """([code,rx,ry,z])=>{const T=THREE,M=Models,r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(1600,1600,false);const s=new T.Scene();M.light(r,s);const h=new T.Group();h.add(eval(code));h.rotation.set(rx,ry,0);s.add(h);const c=new T.PerspectiveCamera(36,1,.1,60);c.position.z=z;r.render(s,c);const u=r.domElement.toDataURL();r.dispose();r.forceContextLoss();return u}"""
with sync_playwright() as p:
    page = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]).new_page()
    for f in ("js/vendor/three.custom.min.js", "js/models.js"): page.add_script_tag(path=str(V3 / f))
    for name, (code, rx, ry, z, size) in SHOTS.items():
        im = Image.open(io.BytesIO(base64.b64decode(page.evaluate(JS, [code, rx, ry, z]).split(",")[1]))).convert("RGBA")
        if name.startswith("goat"): im = im.crop((130, 80, 1470, 1420))  # same frame for every mood
        else: im = im.crop(im.getbbox())
        im.thumbnail((size, size), Image.LANCZOS); im.save(V3 / "img" / f"{name}.webp", quality=88); print(name, im.size)
