// u measures distance along a crest, v runs down its face towards the viewer.
// The layers are projected through a perspective camera with the image plane at z=0.
const terrain = `
 uniform float time, aspect, progress, gather;
 uniform vec2 aim;
 float hill(float x,float center,float width) {
   float d=(x-center)/width; return exp(-d*d);
 }
 vec3 dune(vec2 p,float layer) {
   float v=p.y;
   float t=time*.23;
   float x=p.x*.98+.17;
   float q=x+v*.085*sin(layer*4.+1.)+.012*sin(t+v*3.+layer)+.006*aim.x;
   float y;
   if(layer<.5){
     y=.522-.092*hill(q,.565,.107)-.135*hill(q,.991,.136)+.013*sin(q*38.)+.006*sin(q*67.);
   }else if(layer<1.5){
     y=.604-.125*hill(q,.678,.116)-.185*hill(q,1.08,.195)+.017*sin(q*25.);
   }else if(layer<2.5){
     y=.684-.197*hill(q,.9,.142)-.094*hill(q,.518,.11)+.026*sin(q*24.);
   }else if(layer<3.5){
     y=.77-.169*hill(q,.705,.137)-.13*hill(q,1.16,.165)+.012*sin(q*34.);
   }else{
     y=.895-.212*hill(q,1.015,.145)-.14*hill(q,.475,.186)+.019*sin(q*26.);
   }
   y+=.29*pow(v,1.46)+.016*sin(18.*x+v*7.+layer*2.+t)+.007*sin(42.*x-v*5.+t*.6);
   y+=.007*aim.y*(layer-1.)+.004*sin(56.*x+3.*v+t);
   float z=(layer-3.)*.19+v*.15;
   return vec3((x-.5)*aspect,.5-y,z)*vec3(1.-z*.5,1.-z*.5,1.);
 }
`
export const meshVertex =
  terrain +
  `
 uniform float indexDune;
 varying vec2 coord;
 void main(){
   coord=uv;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(dune(uv,indexDune),1.);
 }
`
export const meshFragment = `
 uniform float indexDune, time, gather;
 uniform vec2 aim;
 varying vec2 coord;
 float hash(vec2 p) {
   vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
   a+=dot(a,a.yzx+33.33);
   return fract((a.x+a.y)*a.z);
 }
 void main(){
   float u=coord.x,v=coord.y;
   float side=sin(u*25.+indexDune*2.+v*2.8+time*.12);
   float brightness=.5+.5*side;
   float rows=84.-indexDune*9.;
   float line=v*rows;
   float thick=max(.008,fwidth(line));
   float strands=1.-smoothstep(.0,.04+thick*.65,abs(fract(line)-.5));
   strands*=1.-smoothstep(.55,1.6,thick);
   float grain=hash(gl_FragCoord.xy);
   float glints=hash(floor(coord*vec2(1750.,rows*4.)));
   float light=exp(-v*(3.7+side*2.))*(.42+brightness*.58);
   float rim=exp(-v*23.);
   float cursor=exp(-15.*pow(abs(u-.6-aim.x*.4),2.));
   float strength=(.75+.34*cursor)*(.76+indexDune*.095);
   float sparkle=pow(grain,5.)*1.38+pow(glints,14.)*.71;
   float density=(.08+.81*strands+sparkle)*light+rim*(.19+.55*grain);
   vec3 color=vec3(.023,.027,.019)+vec3(.61,1.,.047)*density*strength;
   color+=vec3(.28,.3,.11)*rim*pow(grain,2.);
   color=mix(color,vec3(.03),gather*.91);
   gl_FragColor=vec4(color,1.);
 }`
export const particlesVertex =
  terrain +
  `
 attribute vec3 target;
 attribute float salt;
 uniform float ratio, intro;
 uniform vec2 markFrame;
 varying float intensity;
 void main(){
   vec3 point=dune(position.xy,position.z);
   point.y+=pow(salt,6.)*(.11+.035*sin(time+point.x*17.))+.004*sin(time*1.3+salt*120.);
   point.z+=.006;
   point.y+=intro*salt*.48;
   float angle=.33*sin(time*.4)+aim.x*.39;
   mat2 spin=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
   // Gather in camera space, in front of even the nearest dune.
   point=(modelViewMatrix*vec4(point,1.)).xyz;
   vec3 mark=target*min(.94,aspect*markFrame.y);
   mark.xz=spin*mark.xz;
   mark.y+=.018*sin(time*.7)-.022;
   mark*=.5;
   mark.z-=1.;
   mark.x+=(markFrame.x-.5)*aspect*(-mark.z*.5);
   float amount=smoothstep(.0,.8,gather-salt*.18);
   point=mix(point,mark,amount);
   point.y+=sin(amount*3.14159)*sin(salt*42.)*.28;
   intensity=.35+salt*.6+.12*sin(time*2.+salt*120.);
   gl_Position=projectionMatrix*vec4(point,1.);
   gl_PointSize=ratio*(1.+salt*salt*1.42+amount*.58);
 }`
export const particlesFragment = `
 varying float intensity;
 void main(){
   float f=length(gl_PointCoord-.5);
   gl_FragColor=vec4(.71,1.,.22,(1.-smoothstep(.12,.5,f))*intensity);
 }`
