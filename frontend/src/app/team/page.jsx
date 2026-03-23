"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { FiLinkedin, FiX } from "react-icons/fi";

const containerVariants = {
hidden: { opacity: 0 },
show: { opacity: 1, transition: { staggerChildren: 0.15 } }
};

const cardVariants = {
hidden: { opacity: 0, y: 30 },
show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 120 } }
};

export default function TeamPage() {

const [teamData, setTeamData] = useState([]);
const [selectedMember, setSelectedMember] = useState(null);
const [isLoading, setIsLoading] = useState(true);

const cursorCanvasRef = useRef(null);

/* ---------------- FETCH TEAM DATA ---------------- */

useEffect(()=>{

fetch("/api/team")
.then(res=>res.json())
.then(data=>{
  setTeamData(data);
  setIsLoading(false);
})
.catch(err=>{
  console.error("Fetch error:",err);
  setIsLoading(false);
});

},[]);

// Neural Network canvas removed for performance and cleaner aesthetics

/* ---------------- SPLASHER BACKGROUND (WEBGL OPTIMIZED) ---------------- */
  useEffect(()=>{
    const canvas = cursorCanvasRef.current;
    if(!canvas) return;
    const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if(!gl) return;

    let animFrame;

    // Restoring crystal clear 1.0 scale for beautiful crisp fluids
    // High-performance is maintained by the strict 30 FPS cap and 3-octaves.
    const renderScale = 1.0; 

    function resize(){
      canvas.width = window.innerWidth * renderScale;
      canvas.height = window.innerHeight * renderScale;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    }
    resize();
    window.addEventListener("resize",resize);

    const vsSource = `
      attribute vec2 a_position;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    const fsSource = `
      precision mediump float;
      uniform vec2 u_resolution;
      uniform float u_time;
      uniform vec2 u_mouse;

      // Hash function and snoise
      vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
      vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

      float snoise(vec2 v) {
        const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
        vec2 i  = floor(v + dot(v, C.yy));
        vec2 x0 = v - i + dot(i, C.xx);
        vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        vec4 x12 = x0.xyxy + C.xxzz;
        x12.xy -= i1;
        i = mod289(i);
        vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
        vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
        m = m*m; m = m*m;
        vec3 x = 2.0 * fract(p * C.www) - 1.0;
        vec3 h = abs(x) - 0.5;
        vec3 ox = floor(x + 0.5);
        vec3 a0 = x - ox;
        m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
        vec3 g;
        g.x  = a0.x  * x0.x  + h.x  * x0.y;
        g.yz = a0.yz * x12.xz + h.yz * x12.yw;
        return 130.0 * dot(m, g);
      }

      float fbm(vec2 st) {
          float value = 0.0;
          float amplitude = 0.5;
          mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
          for (int i = 0; i < 3; i++) { // Ultra fast performance (3 octaves)
              value += amplitude * snoise(st);
              st = rot * st * 2.0;
              amplitude *= 0.5;
          }
          return value;
      }

      void main() {
          vec2 st = gl_FragCoord.xy / u_resolution.xy;
          float aspect = u_resolution.x / u_resolution.y;
          st.x *= aspect;

          vec2 mouse = u_mouse / u_resolution.xy;
          mouse.x *= aspect;
          
          float dist = distance(st, mouse);
          vec2 dir = normalize(st - mouse + 0.0001);
          float force = exp(-dist * 5.0);
          vec2 smudge = dir * force * 0.05; 
          
          vec2 center = vec2(0.5 * aspect, 0.5);
          float centerDist = distance(st, center);
          float roboMask = smoothstep(0.05, 0.45, centerDist);
          
          vec2 q = vec2(0.0);
          q.x = fbm(st * 1.5 + smudge + vec2(0.0, u_time * 0.02));
          q.y = fbm(st * 1.5 + smudge + vec2(1.0, u_time * 0.02));
          
          vec2 r = vec2(0.0);
          r.x = fbm(st * 1.5 + 1.0 * q + smudge + vec2(1.7, 9.2) + u_time * 0.04);
          r.y = fbm(st * 1.5 + 1.0 * q + smudge + vec2(8.3, 2.8) + u_time * 0.05);
          
          float f = fbm(st * 1.5 + 1.2 * r + smudge);
          
          vec3 bg = vec3(0.0); // Pure deep black, totally hiding the mask
          vec3 glow1 = vec3(0.0, 0.2, 0.5); 
          vec3 glow2 = vec3(0.0, 0.6, 0.8); 
          
          vec3 color = bg;
          float finalF = f * roboMask;
          
          color = mix(color, glow1, smoothstep(0.1, 0.7, finalF));
          color = mix(color, glow2, smoothstep(0.5, 1.0, finalF + q.x * 0.3 * roboMask));
          
          color += glow2 * smoothstep(0.8, 1.0, finalF) * 0.4;
          
          float mouseGlow = exp(-dist * 4.0) * roboMask;
          color += vec3(0.0, 0.3, 0.5) * mouseGlow * 0.15;
          
          color = smoothstep(0.0, 1.0, color);
          color = pow(color, vec3(1.1));
          
          gl_FragColor = vec4(color, 1.0);
      }
    `;

    function createShader(gl, type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Shader compile failed:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vsSource);
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fsSource);

    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    gl.useProgram(program);

    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    const positions = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
      -1,  1,
       1, -1,
       1,  1,
    ]);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const positionLocation = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const resolutionLocation = gl.getUniformLocation(program, "u_resolution");
    const timeLocation = gl.getUniformLocation(program, "u_time");
    const mouseLocation = gl.getUniformLocation(program, "u_mouse");

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let targetMouseX = mouseX;
    let targetMouseY = mouseY;

    const onMouseMove = (e) => {
      targetMouseX = e.clientX;
      targetMouseY = window.innerHeight - e.clientY; 
    };
    window.addEventListener("mousemove", onMouseMove);

    let startTime = Date.now();
    let then = Date.now();
    const fpsInterval = 1000 / 30; // Limit strictly to 30 FPS

    function render() {
      animFrame = requestAnimationFrame(render);
      
      const now = Date.now();
      const elapsed = now - then;
      
      if (elapsed > fpsInterval) {
        then = now - (elapsed % fpsInterval);
        
        // Smooth mouse movement
        mouseX += (targetMouseX - mouseX) * 0.1;
        mouseY += (targetMouseY - mouseY) * 0.1;

        gl.uniform2f(resolutionLocation, gl.canvas.width, gl.canvas.height);
        gl.uniform1f(timeLocation, (Date.now() - startTime) / 1000.0);
        gl.uniform2f(mouseLocation, mouseX, mouseY);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    }
    render();

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      cancelAnimationFrame(animFrame);
    };

  },[]);

/* ---------------- CARD BURST ---------------- */

function createBurst(x,y){

const burst=document.createElement("div");
burst.className="fixed pointer-events-none z-[200]";
burst.style.left=x+"px";
burst.style.top=y+"px";

for(let i=0;i<12;i++){

const p=document.createElement("div");

p.style.position="absolute";
p.style.width="4px";
p.style.height="4px";
p.style.background="#00FF88";
p.style.borderRadius="50%";

const angle=Math.random()*Math.PI*2;
const distance=60+Math.random()*60;

p.animate([
{transform:"translate(0,0)",opacity:1},
{transform:`translate(${Math.cos(angle)*distance}px,${Math.sin(angle)*distance}px)`,opacity:0}
],{
duration:650,
easing:"ease-out"
});

burst.appendChild(p);

}

document.body.appendChild(burst);
setTimeout(()=>burst.remove(),650);

}

/* ---------------- PAGE ---------------- */

return(

<LayoutGroup>

<div className="relative min-h-screen bg-transparent text-white overflow-x-hidden font-sans">

      {/* Neural Network removed for clean architecture 
           Splasher Background */} 
      <canvas
        ref={cursorCanvasRef}
        className="fixed inset-0 z-[-1] pointer-events-none"
      />

      {/* Robot Background */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5, delay: 1.2 }}
        className="fixed inset-0 z-0 overflow-hidden mix-blend-screen pointer-events-none"
      >
        <div className="relative w-full h-full scale-[1.6] translate-y-[8%] md:scale-[1.3] md:translate-y-[2%] md:origin-top pointer-events-auto">
          <iframe 
            src="https://my.spline.design/nexbotrobotcharacterconcept-3PtCn87VZhADwRspVRo4DOBW/" 
            frameBorder="0" 
            width="100%" 
            height="100%" 
            allow="autoplay; fullscreen; xr-spatial-tracking"
            className="w-full h-full opacity-90"
          />
        </div>
      </motion.div>

{/* LOGO */}

<div className="absolute top-4 left-4 md:top-8 md:left-8 z-50">
<img
src="/logo.png"
alt="Armatrix Logo"
className="h-10 md:h-14 opacity-90 hover:opacity-100 transition-opacity mix-blend-screen"
/>
</div>

{/* CONTENT */}

<div className="relative z-10 max-w-7xl mx-auto px-6 pb-24 pointer-events-none">

<div className="h-[30vh] md:h-[45vh]" />

<div className="mb-12 md:mb-20 text-center pointer-events-auto">

<motion.div
initial={{opacity:0,scale:0.9}}
animate={{opacity:1,scale:1}}
className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/5 border border-white/10 mb-6 font-mono text-sm text-[#00FF88]"

>

Engineering Team
</motion.div>

<h1 className="text-4xl md:text-7xl font-extrabold tracking-tighter uppercase leading-tight">
The <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00FF88] to-[#0088FF]">Minds</span>
<br/>Behind The Matrix
</h1>

</div>

<AnimatePresence mode="wait">
{isLoading ? (
<motion.div 
  key="loader"
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  exit={{ opacity: 0 }}
  className="flex flex-col items-center justify-center min-h-[40vh] col-span-full pointer-events-auto"
>
  <div className="relative w-20 h-20">
    <div className="absolute inset-0 border-t-2 border-r-2 border-[#00FF88] rounded-full animate-spin"></div>
    <div className="absolute inset-2 border-b-2 border-l-2 border-[#0088FF] rounded-full animate-[spin_1.5s_linear_infinite_reverse]"></div>
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
    </div>
  </div>
  <p className="mt-6 text-[#00FF88] tracking-[0.2em] font-mono text-sm uppercase animate-pulse">
    Initializing Team
  </p>
</motion.div>
) : (
<motion.div
key="grid"
variants={containerVariants}
initial="hidden"
animate="show"
className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"

>

{teamData.map(member=>(

<motion.div
key={member.id}
variants={cardVariants}
whileHover={{y:-10,scale:1.05}}
transition={{type:"spring",stiffness:280,damping:25}}
onClick={(e)=>{
createBurst(e.clientX,e.clientY);
setSelectedMember(member);
}}
className="cursor-pointer group relative bg-white/[0.02] border border-white/[0.05] rounded-3xl p-6 md:p-12 backdrop-blur-sm overflow-hidden hover:bg-white/[0.05] hover:border-white/[0.15] hover:shadow-[0_0_40px_rgba(0,180,255,0.15)] flex flex-col h-full pointer-events-auto transition-all duration-300"

>

<div className="absolute -bottom-4 -right-2 text-8xl font-black text-white/[0.02]">
{member.ini}
</div>

<div className="relative z-10">

<h3 className="text-lg md:text-xl font-bold">
{member.name}
</h3>

<p className="text-xs text-[#00FF88] uppercase mt-1">
{member.role}
</p>

<p className="text-sm text-gray-400 mt-3 line-clamp-3">
{member.bio}
</p>

</div>

</motion.div>

))}

</motion.div>
)}
</AnimatePresence>

</div>

{/* MODAL */}

<AnimatePresence>

{selectedMember && (

<motion.div
initial={{opacity:0}}
animate={{opacity:1}}
exit={{opacity:0}}
className="fixed inset-0 z-[100] bg-[#01030a]/90 flex items-center justify-center p-4"
onClick={()=>setSelectedMember(null)}

>

<motion.div
initial={{scale:0.9,opacity:0}}
animate={{scale:1,opacity:1}}
exit={{scale:0.9,opacity:0}}
transition={{duration: 0.15, ease: "easeOut"}}
className="relative bg-[#020512] border border-cyan-500/20 rounded-3xl p-6 md:p-10 max-w-xl w-full shadow-[0_0_60px_rgba(0,150,255,0.15)]"
onClick={(e)=>e.stopPropagation()}

>

<button
onClick={()=>setSelectedMember(null)}
className="absolute top-5 right-5 text-gray-400 hover:text-white"

>

<FiX size={22}/>
</button>

<h2 className="text-2xl md:text-3xl font-bold">
{selectedMember.name}
</h2>

<p className="text-[#00FF88] font-mono mt-1">
{selectedMember.role}
</p>

<p className="text-gray-300 mt-6 leading-relaxed">
{selectedMember.bio}
</p>

<div className="flex flex-wrap gap-2 mt-6">
{selectedMember.tags.map((tag,i)=>(
<span key={i} className="text-xs px-2 py-1 bg-white/5 border border-white/10 rounded">
{tag}
</span>
))}
</div>

<a
href={selectedMember.li}
target="_blank"
className="flex items-center gap-2 mt-8 text-[#00FF88]"

>

<FiLinkedin/>
Connect on LinkedIn
</a>

</motion.div>

</motion.div>

)}

</AnimatePresence>

</div>

</LayoutGroup>

);

}
