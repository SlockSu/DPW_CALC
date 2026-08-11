
from geometry import classify_die

def generate_layout(p):

    wafer_r=float(p["wafer"])*1000/2
    effective_r=wafer_r-float(p["edge_exclusion"])*1000

    dw=float(p["die_width"])
    dh=float(p["die_height"])

    px=dw+float(p["scribe_x"])
    py=dh+float(p["scribe_y"])

    layout=[]
    idx=1

    nx=int(wafer_r/px)+3
    ny=int(wafer_r/py)+3

    for ix in range(-nx,nx+1):
        for iy in range(-ny,ny+1):

            x=ix*px
            y=iy*py

            status=classify_die(
                x,y,
                dw,dh,
                wafer_r,
                effective_r
            )

            layout.append({
                "id":idx,
                "x":x,
                "y":y,
                "x_mm":round(x/1000,3),
                "y_mm":round(y/1000,3),
                "width":dw,
                "height":dh,
                "type":status
            })

            idx+=1

    return layout
