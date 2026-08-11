
const canvas=document.getElementById("canvas");
const ctx=canvas.getContext("2d");

let layout=[];

const cx=400;
const cy=400;
const waferRadiusPx=300;

function waferToCanvas(x,y,scale){
return {
x:cx+x*scale,
y:cy-y*scale
};
}

function calculate(){

fetch("/api/calculate",{
method:"POST",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({
wafer:wafer.value,
edge_exclusion:edge.value,
die_width:dw.value,
die_height:dh.value,
scribe_x:sx.value,
scribe_y:sy.value
})
})
.then(r=>r.json())
.then(r=>{

layout=r.layout;

result.innerHTML=
`Total Die:${r.total_die}
 Full:${r.full_die}
 Partial:${r.partial_die}
 Invalid:${r.invalid_die}`;

draw();

});

}


function draw(){

ctx.clearRect(0,0,800,800);

let scale=waferRadiusPx/(Number(wafer.value)*1000/2);


// wafer

ctx.beginPath();
ctx.arc(cx,cy,waferRadiusPx,0,Math.PI*2);
ctx.strokeStyle="#94a3b8";
ctx.stroke();


// axis

ctx.strokeStyle="#cbd5e1";
ctx.beginPath();
ctx.moveTo(cx,100);
ctx.lineTo(cx,700);
ctx.moveTo(100,cy);
ctx.lineTo(700,cy);
ctx.stroke();


// center

ctx.fillStyle="#334155";
ctx.beginPath();
ctx.arc(cx,cy,4,0,Math.PI*2);
ctx.fill();



layout.forEach(d=>{

let p=waferToCanvas(d.x,d.y,scale);

let w=d.width*scale;
let h=d.height*scale;

let color=
d.type==="full"?"#22c55e":
d.type==="partial"?"#eab308":
"#ef4444";


ctx.fillStyle=color+"35";
ctx.strokeStyle=color;


ctx.fillRect(
p.x-w/2,
p.y-h/2,
w,
h
);

ctx.strokeRect(
p.x-w/2,
p.y-h/2,
w,
h
);

});

}
