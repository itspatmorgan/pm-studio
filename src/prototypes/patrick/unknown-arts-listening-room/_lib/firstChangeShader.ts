// The first test of the room becoming somewhere else: Ocean of Memories, before it moved into the Listening Room itself.
export const FIRST_CHANGE = `precision highp float;
uniform vec2 uRes,uLook;uniform float uZoom,uTime,uDay,uTide,uTurn,uThrow,uLoud,uSwell,uMove;
uniform sampler2D uDayP,uNight,uBare,uTideP,uSea,uMask,uFilm;
const vec2 TAKES=vec2(.75,.421875);const float FAR=7.1,PHOTO=16./9.;
const vec4 WALLS=vec4(-3.48,3.355,-1.444,2.157);
const vec2 MID=vec2(.655,.42),HALF=vec2(.1228,.164);
const vec3 PLAYER=vec3(-1.49,-.14,7.1);
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.55+noise(p*2.1+7.)*.3+noise(p*4.3+3.)*.15;}
vec2 at(vec3 P){return .5+.5*vec2(P.x,-P.y)/(P.z*TAKES);}
float things(vec2 u){return texture2D(uMask,u).r;}
// How far a place on the walls is from the record player, going round the corners.
float way(vec3 P,float s){vec2 a=vec2(P.x-PLAYER.x,P.y-PLAYER.y);float z=FAR-P.z;
  if(s<.5)return length(a);
  if(s<2.5)return length(vec2(abs(a.x)+z,a.y));
  return length(vec2(a.x,abs(a.y)+z));}
vec3 light(vec3 c){float g=dot(c,vec3(.3,.5,.2));return mix(vec3(g),c,.8)*vec3(.62,.78,.95);}
vec3 film(vec2 q){return texture2D(uFilm,clamp(q,.01,.99)).rgb*vec3(1.06,.98,.86);}
// The room before any stone has turned. The sea's light comes in ahead of the sea.
vec3 before(vec2 u,float wet){vec3 n=mix(texture2D(uNight,u).rgb,texture2D(uDayP,u).rgb,uDay);return mix(n,texture2D(uTideP,u).rgb,wet);}
// What is through the openings: the sea, moving.
vec3 sea(vec2 u){
  float open=texture2D(uMask,u).g;
  if(open>.01){
    float low=smoothstep(.505,.58,u.y);float t=uTime*uMove;
    vec2 w=vec2(fbm(vec2(u.x*26.+t*.25,u.y*70.-t*.9))-.5,fbm(vec2(u.x*18.-t*.3,u.y*60.-t*1.2+9.))-.5);
    vec2 to=u+w*vec2(.010,.022)*low*(.6+.9*uSwell);to.y+=.006*sin(t*.7+u.x*9.)*low*(1.+uSwell);
    u=mix(u,to,texture2D(uMask,to).g*open);
  }
  vec3 c=texture2D(uSea,u).rgb;
  if(open>.01){float t=uTime*uMove;
    float f=fbm(vec2(u.x*5.-t*.05,u.y*7.+t*.02));
    c=mix(c,vec3(.36,.43,.5),open*.34*smoothstep(.35,.75,f));
    float crest=smoothstep(.63,.8,fbm(vec2(u.x*20.+t*.2,u.y*85.-t*1.1)));
    c+=vec3(.5,.58,.62)*crest*open*smoothstep(.52,.62,u.y)*.35*(.5+uSwell);}
  return c;}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y*2.;
  vec3 d=vec3(p*uZoom,1.);float cy=cos(uLook.x),sy=sin(uLook.x),cx=cos(uLook.y),sx=sin(uLook.y);
  d=vec3(d.x,d.y*cx+sx*d.z,d.z*cx-d.y*sx);d=vec3(d.x*cy+d.z*sy,d.y,d.z*cy-d.x*sy);
  if(abs(d.y)<1e-4)d.y=1e-4;if(abs(d.x)<1e-4)d.x=1e-4;
  vec2 uv=at(d);
  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.){gl_FragColor=vec4(0,0,0,1);return;}
  // Which wall this line of sight meets, and where.
  float back=FAR/d.z,side=(d.x>0.?WALLS.y:WALLS.x)/d.x,level=(d.y>0.?WALLS.w:WALLS.z)/d.y;
  float s=0.;vec3 P=d*back;
  if(side<back&&side<level){P=d*side;s=d.x>0.?2.:1.;}else if(level<back){P=d*level;s=d.y>0.?3.:4.;}
  vec3 pools=texture2D(uMask,uv).rgb;float thing=pools.r,sheet=pools.b,t=uTime*uMove;
  float wet=smoothstep(0.,.75,uTide);
  vec3 col;float water=0.;
  float turned=smoothstep(0.,.14,uTurn-way(P,s)/9.*.86);
  if(s>3.5){
    // The tide, in from the window first and then over everything.
    float reach=length((P.xz-vec2(3.3,5.6))*vec2(1.,.8))/8.2;
    float edge=reach+.16*(fbm(P.xz*1.3)-.5)+.012*sin(t*1.1+P.x*1.7);
    float front=uTide*1.35-edge;
    water=smoothstep(0.,.035,front);
    float z=P.z;
    vec2 rip=vec2(fbm(P.xz*3.4+vec2(t*.22,-t*.3))-.5,fbm(P.xz*3.1+vec2(-t*.26,t*.18)+5.)-.5);
    vec2 g=P.xz-vec2(PLAYER.x,6.8);float r=length(g);
    rip+=normalize(g+.001)*sin(r*9.-t*3.)*.35*exp(-r*.45)*(.25+uSwell);
    vec2 u=uv+rip*vec2(.010,.016)*water*sheet*(.5+uSwell)*smoothstep(7.1,5.6,z);
    vec3 old=mix(texture2D(uNight,uv).rgb,texture2D(uDayP,uv).rgb,uDay);
    old=mix(old,light(old)*.8,wet*.35);
    // Just ahead of the water the floor is already dark with it.
    old*=1.-.45*smoothstep(-.09,.0,front);
    vec3 in_=mix(texture2D(uTideP,u).rgb,texture2D(uSea,u).rgb,turned);
    in_+=vec3(.45,.56,.62)*pow(max(0.,rip.x+rip.y),2.)*.7*(.4+uSwell)*sheet;
    col=mix(old,in_,water);
    float lace=smoothstep(.42,.72,fbm(P.xz*9.+vec2(t*.1,0.)));
    float foam=smoothstep(-.004,.006,front)*smoothstep(.075,.0,front)*(.35+.65*lace)+.35*smoothstep(.012,.0,abs(front-.11))*lace;
    col+=vec3(.52,.6,.64)*foam*mix(.0,1.,sheet)*step(.001,uTide)*step(uTide,.999)*(.35+.65*(1.-uDay));
  }else{
    vec3 o=before(uv,wet);
    // The walls, stone by stone: each turns over where it is, first round the player and then outward.
    vec2 ab=s<.5?P.xy:s<2.5?P.zy:P.xz;vec2 size=vec2(.56,.29);
    vec2 g=ab/size;g.x+=.5*mod(floor(g.y),2.);vec2 c=floor(g),l=fract(g)-.5;
    vec2 m=(c+.5);m.x-=.5*mod(c.y,2.);m*=size;
    vec3 C=s<.5?vec3(m,FAR):s<2.5?vec3(P.x,m.y,m.x):vec3(m.x,P.y,m.y);
    float D=way(C,s)/9.*.76+hash(c+s*17.)*.13;
    float k=clamp((uTurn-D)/.11,0.,1.);
    if(k<=0.)col=o;
    else if(k>=1.)col=sea(uv);
    else{
      float a=k*k*(3.-2.*k)*3.14159265,co=cos(a),si=sin(a);
      vec2 q=l;q.x/=max(abs(co),.001);q.y*=1.+.35*l.x*si;q/=1.+.06*si;
      vec3 gap=mix(sea(uv)*(.55+.3*texture2D(uMask,uv).g),light(texture2D(uBare,uv).rgb)*.3,things(uv));
      if(abs(q.x)>.5||abs(q.y)>.5)col=gap;
      else{
        vec2 w=m+q*size;vec3 Q=s<.5?vec3(w,FAR):s<2.5?vec3(P.x,w.y,w.x):vec3(w.x,P.y,w.y);
        vec2 u=clamp(at(Q),.001,.999);
        if(co>0.)col=mix(before(u,wet),light(texture2D(uBare,u).rgb),things(u)*(.4+.6*wet));
        else col=mix(sea(u),light(texture2D(uBare,u).rgb)*.7,things(u));
        col*=mix(.42,1.,abs(co));
        float rim=smoothstep(.5,.44,abs(q.x))*smoothstep(.5,.42,abs(q.y));col*=mix(.55,1.,mix(1.,rim,si));
        col+=vec3(.2,.25,.29)*si*smoothstep(.43,.5,abs(q.x))*.4;
      }
    }
  }
  // The curtain is drawn aside, and it is another curtain.
  vec2 cu=abs(uv-vec2(.833,.44))-vec2(.036,.34);float cloth=1.-smoothstep(0.,.006,max(cu.x,cu.y));
  if(cloth>0.&&s<3.5){float go=clamp((uTurn-.52)/.16,0.,1.);go=go*go*(3.-2.*go);
    float line=mix(.79,.885,go)+.006*sin(uv.y*17.+t*1.3)*sin(go*3.1416);
    vec2 u=uv;u.x+=.0035*(uv.y-.1)*sin(t*.8+uv.y*4.)*uTurn*cloth*(1.-pools.g);
    col=mix(col,mix(before(uv,wet),mix(texture2D(uSea,u).rgb,sea(uv),pools.g),smoothstep(line+.004,line-.004,uv.x)),cloth);}
  // What stands in the room stays where it is. Only its light changes, and its feet get wet.
  if(thing>.003){vec3 here=mix(before(uv,wet),texture2D(uSea,uv).rgb,turned);col=mix(col,here,s>3.5?thing*max(1.-water,.0)+thing*water:thing);}
  // The candles are never quite still.
  vec2 fl=(uv-vec2(.742,.71))*vec2(PHOTO,1.);float waver=noise(vec2(t*5.,1.))+.5*noise(vec2(t*11.,4.))-.75;
  col*=1.+.22*waver*exp(-dot(fl,fl)/.02)*(1.-uDay);
  // Fog comes in with it.
  float fog=fbm(d.xy/d.z*vec2(2.2,3.)+vec2(-t*.035,t*.012));
  col+=vec3(.2,.27,.33)*smoothstep(.38,.85,fog)*.2*max(uTurn,uTide*.5)*(1.-uDay)*smoothstep(.95,.3,uv.y);
  // The film, its light on the room, and its reflection in the water.
  vec3 glow=(film(vec2(.3,.3))+film(vec2(.7,.3))+film(vec2(.5))+film(vec2(.3,.7))+film(vec2(.7)))/5.;
  vec2 from=(uv-MID)*vec2(PHOTO,1.);vec3 lit=mix(max(texture2D(uDayP,uv).rgb,.04),texture2D(uSea,uv).rgb*1.5+.05,turned);
  float power=uThrow*(1.-.6*uDay);
  col+=lit*glow*.4/(1.+9.*dot(from,from))*power;
  vec2 f=(uv-MID)/HALF;vec2 e=abs(f)-1.;float in2=1.-smoothstep(-.03,.01,max(e.x,e.y));
  col*=1.-.5*in2*power*smoothstep(0.,.06,dot(glow,vec3(.333)));col+=film(f*.5+.5)*.72*in2*power;
  if(uv.y>.741){float below=uv.y-.741;
    vec2 wob=(vec2(fbm(P.xz*3.4+vec2(t*.22,-t*.3)),fbm(P.xz*3.1+vec2(-t*.26,t*.18)+5.))-.5)*vec2(.12,.5)*water*(.25+.75*sheet);
    vec2 r=(vec2(uv.x,.741-below)-MID)/HALF+wob;float b=mix(.5,.1,water);
    float mir=smoothstep(1.+b,1.-b,abs(r.x))*smoothstep(1.+b,1.-b,abs(r.y));
    col+=mix(glow*.3,film(r*.5+.5)*.42,water)*mir*(.25+.75*sheet)*(1.-thing)*power;}
  col*=1.-(.1+.24*(1.-uDay))*pow(length(p*vec2(uRes.y/uRes.x,1.))*.72,2.4);
  col+=(hash(gl_FragCoord.xy+fract(uTime))-.5)*.022*(1.-uDay);
  gl_FragColor=vec4(max(col,0.),1.);
}
`;
