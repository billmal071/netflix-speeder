import sys, zlib, struct
out = sys.argv[1]

def inside_round(x, y, r):  # unit square rounded rect, radius r
    cx = min(max(x, r), 1 - r); cy = min(max(y, r), 1 - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r

def in_tri(px, py, a, b, c):
    def s(p, q, r): return (p[0]-r[0])*(q[1]-r[1]) - (q[0]-r[0])*(p[1]-r[1])
    p = (px, py)
    d1, d2, d3 = s(p, a, b), s(p, b, c), s(p, c, a)
    neg = d1 < 0 or d2 < 0 or d3 < 0; pos = d1 > 0 or d2 > 0 or d3 > 0
    return not (neg and pos)

W, H = 0.30, 0.46
def chevron(x0):
    return ((x0, .5 - H/2), (x0 + W, .5), (x0, .5 + H/2))
T1 = chevron(0.17); T2 = chevron(0.17 + W * 0.95)

def sample(x, y):
    if not inside_round(x, y, 0.22): return (0, 0, 0, 0)
    if in_tri(x, y, *T1) or in_tri(x, y, *T2): return (255, 255, 255, 255)
    return (229, 9, 20, 255)

def png(size, ss=4):
    rows = []
    for j in range(size):
        row = bytearray([0])
        for i in range(size):
            acc = [0, 0, 0, 0]
            for sj in range(ss):
                for si in range(ss):
                    r, g, b, a = sample((i + (si + .5) / ss) / size, (j + (sj + .5) / ss) / size)
                    acc[0] += r * a; acc[1] += g * a; acc[2] += b * a; acc[3] += a
            n = ss * ss
            A = acc[3]
            if A: row += bytes([round(acc[0] / A), round(acc[1] / A), round(acc[2] / A), round(A / n)])
            else: row += bytes(4)
        rows.append(bytes(row))
    def chunk(t, d):
        c = struct.pack(">I", len(d)) + t + d
        return c + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(b"".join(rows), 9)) + chunk(b"IEND", b""))

for s in (16, 32, 48, 128):
    open(f"{out}/icon{s}.png", "wb").write(png(s))
