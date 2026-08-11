
import math

def die_corners(cx, cy, w, h):
    hw=w/2
    hh=h/2
    return [
        (cx-hw,cy-hh),
        (cx-hw,cy+hh),
        (cx+hw,cy-hh),
        (cx+hw,cy+hh)
    ]

def classify_die(cx, cy, die_w, die_h, wafer_r, effective_r):
    corners=die_corners(cx,cy,die_w,die_h)

    distances=[
        math.hypot(x,y)
        for x,y in corners
    ]

    max_r=max(distances)

    # outside physical wafer
    if max_r > wafer_r:
        return "invalid"

    # complete die in usable area
    if max_r <= effective_r:
        return "full"

    # complete die inside wafer but outside usable area
    return "partial"
