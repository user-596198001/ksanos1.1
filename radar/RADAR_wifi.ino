// ESP32 Sweep Radar + Wi-Fi Dashboard
// HC-SR04 on SG90 servo, passive buzzer through 2N2222
// Pins: TRIG 27, ECHO 26 (via 1k/2k divider), BUZZER 25, SERVO 13
// Join Wi-Fi "ESP32-Radar" with the password you set below, then open http://192.168.4.1

#include <WiFi.h>
#include <WebServer.h>
#include <ESP32Servo.h>

// ---------- Wi-Fi (the ESP32 makes its own network) ----------
const char* AP_SSID = "ESP32-Radar";
const char* AP_PASS = "";               // set your own, at least 8 characters

// ---------- pins ----------
const int TRIG_PIN   = 27;
const int ECHO_PIN   = 26;
const int BUZZER_PIN = 25;
const int SERVO_PIN  = 13;

// ---------- sweep ----------
const int      MIN_ANGLE = 15;
const int      MAX_ANGLE = 165;
const uint32_t STEP_MS   = 20;          // 1 degree every 20 ms = 3 s per pass
const bool     LOCK_ON   = true;        // hold the sweep while a target is inside 10 cm

// ---------- sensor ----------
const uint32_t PING_MS         = 60;    // HC-SR04 needs ~60 ms between pings
const uint32_t ECHO_TIMEOUT_US = 12000; // stop waiting after ~2 m
const float    NO_ECHO_CM      = 999;

// ---------- warning zones (cm) ----------
const float FAR_CM  = 40;               // F
const float MID_CM  = 20;               // M
const float NEAR_CM = 10;               // N
const float HYST_CM = 2;                // move 2 cm back out before a zone releases

// ---------- buzzer ----------
const int      BUZZ_HZ  = 2500;
const uint32_t BEEP_MS  = 60;
const uint32_t FAST_GAP = 60;
const uint32_t SLOW_GAP = 250;
const uint32_t HALF_US  = 1000000UL / BUZZ_HZ / 2;

enum Zone { SILENT, SLOW, FAST, STEADY };
const char* ZONE_NAME[] = {"CLEAR", "SLOW", "FAST", "STEADY"};

Servo     radarServo;
WebServer server(80);

int      angle = MIN_ANGLE, dir = 1;
uint32_t lastStep = 0, lastPing = 0, phaseStart = 0, lastToggleUs = 0;
bool     buzzOn = false, pinHigh = false;
Zone     zone = SILENT;
float    history[3] = {NO_ECHO_CM, NO_ECHO_CM, NO_ECHO_CM};
int      histIdx = 0;
float    distNow = NO_ECHO_CM;
float    sweepMap[181];                 // last reading at each angle, -1 = nothing

// ---------- stats for the dashboard ----------
uint32_t pings = 0, echoes = 0, sweeps = 0, detections = 0;
uint32_t zoneMs[4] = {0, 0, 0, 0};
uint32_t zoneSince = 0;

// ================= buzzer =================
void beepBlocking(int ms) {             // same method as the code that already worked
  long cycles = (long)ms * BUZZ_HZ / 1000;
  for (long i = 0; i < cycles; i++) {
    digitalWrite(BUZZER_PIN, HIGH); delayMicroseconds(HALF_US);
    digitalWrite(BUZZER_PIN, LOW);  delayMicroseconds(HALF_US);
  }
}

void serviceTone() {                    // runs every loop: tone without stopping the sweep
  if (!buzzOn) {
    if (pinHigh) { digitalWrite(BUZZER_PIN, LOW); pinHigh = false; }
    return;
  }
  uint32_t nowUs = micros();
  if (nowUs - lastToggleUs >= HALF_US) {
    lastToggleUs = nowUs;
    pinHigh = !pinHigh;
    digitalWrite(BUZZER_PIN, pinHigh ? HIGH : LOW);
  }
}

void updateBuzzer(uint32_t now) {
  if (zone == SILENT) { buzzOn = false; return; }
  if (zone == STEADY) { buzzOn = true;  return; }
  uint32_t gap = (zone == FAST) ? FAST_GAP : SLOW_GAP;
  uint32_t t = now - phaseStart;
  if (buzzOn && t >= BEEP_MS)    { buzzOn = false; phaseStart = now; }
  else if (!buzzOn && t >= gap)  { buzzOn = true;  phaseStart = now; }
}

// ================= sensor =================
float readDistance() {
  digitalWrite(TRIG_PIN, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  unsigned long us = pulseIn(ECHO_PIN, HIGH, ECHO_TIMEOUT_US);
  if (us == 0) return NO_ECHO_CM;
  float cm = us / 58.0;
  return (cm < 2) ? NO_ECHO_CM : cm;
}

float median3(float a, float b, float c) {
  if (a > b) { float t = a; a = b; b = t; }
  if (b > c) { float t = b; b = c; c = t; }
  if (a > b) { float t = a; a = b; b = t; }
  return b;
}

Zone classify(float d, Zone now) {
  float n = NEAR_CM + (now >= STEADY ? HYST_CM : 0);
  float m = MID_CM  + (now >= FAST   ? HYST_CM : 0);
  float f = FAR_CM  + (now >= SLOW   ? HYST_CM : 0);
  bool N = d <= n, M = d <= m, F = d <= f;
  if (N) return STEADY;                 // STEADY = N
  if (M) return FAST;                   // FAST   = M AND NOT N
  if (F) return SLOW;                   // SLOW   = F AND NOT M
  return SILENT;                        // SILENT = NOT F
}

void updateSensor(uint32_t now) {
  if (now - lastPing < PING_MS) return;
  lastPing = now;

  float cm = readDistance();
  pings++;
  if (cm < NO_ECHO_CM) echoes++;
  sweepMap[angle] = (cm < NO_ECHO_CM) ? cm : -1;

  history[histIdx] = cm;
  histIdx = (histIdx + 1) % 3;
  distNow = median3(history[0], history[1], history[2]);

  Zone next = classify(distNow, zone);
  if (next != zone) {
    zoneMs[zone] += now - zoneSince;
    zoneSince = now;
    if (zone == SILENT) detections++;
    zone = next;
    phaseStart = now;
    buzzOn = (zone != SILENT);
  }

  Serial.print(angle); Serial.print(',');
  Serial.print(distNow < NO_ECHO_CM ? distNow : -1, 1); Serial.print(',');
  Serial.println(ZONE_NAME[zone]);
}

// ================= servo =================
void updateServo(uint32_t now) {
  if (now - lastStep < STEP_MS) return;
  lastStep = now;
  if (LOCK_ON && zone == STEADY) return;
  angle += dir;
  if (angle >= MAX_ANGLE || angle <= MIN_ANGLE) { dir = -dir; sweeps++; }
  radarServo.write(angle);
}

// ================= dashboard =================
const char PAGE[] PROGMEM = R"rawliteral(
<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ESP32 Radar</title>
<style>
:root{--bg:#0b1210;--panel:#111c18;--line:#1f3a30;--grid:#2e5a48;--txt:#d8f3e6;--mut:#7fa595;--g:#3ddc84;--y:#ffd23f;--o:#ff8c2b;--r:#ff4d4d}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--txt);font-family:system-ui,Segoe UI,Arial,sans-serif}
header{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid var(--line)}
h1{font-size:18px;margin:0;letter-spacing:.5px}#conn{font-size:13px;color:var(--mut)}#conn.ok{color:var(--g)}
main{max-width:980px;margin:0 auto;padding:16px;display:grid;gap:16px;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)}
@media(max-width:760px){main{grid-template-columns:minmax(0,1fr)}}
.card{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:14px}
canvas{width:100%;display:block}
.status{display:flex;align-items:center;gap:10px;margin-bottom:12px}
#zone{font-size:22px;font-weight:700;padding:4px 12px;border-radius:8px;background:#163126;color:var(--g)}
#lock{font-size:12px;color:var(--r);display:none}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.m{background:#0e1814;border:1px solid var(--line);border-radius:10px;padding:10px}
.m b{display:block;font-size:22px;margin-top:2px}.m span{font-size:12px;color:var(--mut)}
.bar{display:flex;height:10px;border-radius:5px;overflow:hidden;margin-top:6px;background:#0e1814}
.legend{display:flex;gap:12px;font-size:12px;color:var(--mut);margin-top:8px;flex-wrap:wrap}
.dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px}
select{background:#0e1814;color:var(--txt);border:1px solid var(--line);border-radius:6px;padding:3px 6px}
.row{display:flex;justify-content:space-between;align-items:center;font-size:13px;color:var(--mut);margin-bottom:6px}
</style></head><body>
<header><h1>ESP32 SWEEP RADAR</h1><div id="conn">connecting...</div></header>
<main>
 <div class="card">
  <div class="row"><span>Live sweep</span><label>Range <select id="rng"><option>50</option><option selected>100</option><option>200</option></select> cm</label></div>
  <canvas id="radar" width="600" height="330"></canvas>
  <div class="legend"><span><i class="dot" style="background:var(--r)"></i>&le;10 cm</span><span><i class="dot" style="background:var(--o)"></i>&le;20 cm</span><span><i class="dot" style="background:var(--y)"></i>&le;40 cm</span><span><i class="dot" style="background:var(--g)"></i>beyond</span></div>
  <div style="margin-top:14px"><div class="row"><span>Distance, last 30 s</span></div>
   <canvas id="spark" width="600" height="110"></canvas></div>
 </div>
 <div class="card">
  <div class="status"><div id="zone">CLEAR</div><div id="lock">TARGET LOCK</div></div>
  <div class="grid">
   <div class="m"><span>Distance now</span><b id="dist">--</b></div>
   <div class="m"><span>Servo angle</span><b id="ang">--</b></div>
   <div class="m"><span>Closest object</span><b id="cl">--</b></div>
   <div class="m"><span>Detections</span><b id="det">0</b></div>
   <div class="m"><span>Sweeps</span><b id="sw">0</b></div>
   <div class="m"><span>Echo success</span><b id="ok">--</b></div>
   <div class="m"><span>Pings sent</span><b id="pg">0</b></div>
   <div class="m"><span>Uptime</span><b id="up">--</b></div>
  </div>
  <div style="margin-top:12px"><div class="row"><span>Time in each zone</span></div>
   <div class="bar" id="zbar"></div></div>
 </div>
</main>
<script>
const C={clear:'#3ddc84',slow:'#ffd23f',fast:'#ff8c2b',steady:'#ff4d4d',grid:'#2e5a48',mut:'#7fa595'};
const ZN=['CLEAR','SLOW','FAST','STEADY'],ZC=[C.clear,C.slow,C.fast,C.steady];
const rc=document.getElementById('radar'),rx=rc.getContext('2d');
const sc=document.getElementById('spark'),sx=sc.getContext('2d');
let hist=[],fails=0;
const col=d=>d<=10?C.steady:d<=20?C.fast:d<=40?C.slow:C.clear;
function fmt(s){s=Math.floor(s/1000);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),q=s%60;return (h?h+'h ':'')+m+'m '+q+'s'}
function drawRadar(j){
 const W=rc.width,H=rc.height,cx=W/2,cy=H-14,R=Math.min(cx-10,cy-8),range=+document.getElementById('rng').value;
 rx.clearRect(0,0,W,H);rx.lineWidth=1;rx.font='11px system-ui';rx.fillStyle=C.mut;
 [10,20,40,range].filter((v,i,a)=>v<=range&&a.indexOf(v)===i).forEach(v=>{const r=R*v/range;rx.strokeStyle=v===range?C.grid:'#24473a';
  rx.beginPath();rx.arc(cx,cy,r,Math.PI,0);rx.stroke();if(r>18){const L=v===range?v+' cm':''+v;rx.textAlign=v===range?'right':'left';rx.fillText(L,v===range?cx+r-4:cx+r+3,cy-3);rx.textAlign='left'}});
 for(let a=15;a<=165;a+=30){const t=a*Math.PI/180;rx.strokeStyle='#1d3a2f';rx.beginPath();rx.moveTo(cx,cy);rx.lineTo(cx+R*Math.cos(t),cy-R*Math.sin(t));rx.stroke()}
 const t=j.a*Math.PI/180;
 for(let k=0;k<26;k++){const tt=t-j.dir*k*Math.PI/180;rx.strokeStyle='rgba(61,220,132,'+(0.35*(1-k/26))+')';rx.lineWidth=3;
  rx.beginPath();rx.moveTo(cx,cy);rx.lineTo(cx+R*Math.cos(tt),cy-R*Math.sin(tt));rx.stroke()}
 rx.lineWidth=2;rx.strokeStyle=C.clear;rx.beginPath();rx.moveTo(cx,cy);rx.lineTo(cx+R*Math.cos(t),cy-R*Math.sin(t));rx.stroke();
 j.map.forEach((d,i)=>{if(d<0||d>range)return;const a=(j.min+i)*Math.PI/180,r=R*d/range;
  rx.fillStyle=col(d);rx.beginPath();rx.arc(cx+r*Math.cos(a),cy-r*Math.sin(a),3.2,0,7);rx.fill()});
 rx.fillStyle='#3ddc84';rx.beginPath();rx.arc(cx,cy,4,0,7);rx.fill();
}
function drawSpark(){
 const W=sc.width,H=sc.height,max=+document.getElementById('rng').value;sx.clearRect(0,0,W,H);
 [[10,C.steady],[20,C.fast],[40,C.slow]].forEach(([v,c])=>{const y=H-H*v/max;sx.strokeStyle=c;sx.globalAlpha=.35;sx.setLineDash([3,4]);sx.beginPath();sx.moveTo(0,y);sx.lineTo(W,y);sx.stroke()});
 sx.globalAlpha=1;sx.setLineDash([]);sx.strokeStyle='#d8f3e6';sx.lineWidth=1.5;sx.beginPath();let pen=false;
 hist.forEach((d,i)=>{const x=W*i/119;if(d<0){pen=false;return}const y=H-H*Math.min(d,max)/max;pen?sx.lineTo(x,y):sx.moveTo(x,y);pen=true});sx.stroke();
}
function show(j){
 document.getElementById('conn').textContent='live';document.getElementById('conn').className='ok';
 const z=document.getElementById('zone');z.textContent=ZN[j.z];z.style.color=ZC[j.z];z.style.background=ZC[j.z]+'22';
 document.getElementById('lock').style.display=j.lock?'block':'none';
 document.getElementById('dist').textContent=j.d<0?'--':j.d.toFixed(1)+' cm';
 document.getElementById('ang').textContent=j.a+'°';
 document.getElementById('cl').textContent=j.cl<0?'--':j.cl.toFixed(0)+' cm @ '+j.ca+'°';
 document.getElementById('det').textContent=j.det;document.getElementById('sw').textContent=j.sw;
 document.getElementById('pg').textContent=j.pg;document.getElementById('ok').textContent=j.pg?Math.round(100*j.ec/j.pg)+'%':'--';
 document.getElementById('up').textContent=fmt(j.up);
 const tot=j.zt.reduce((a,b)=>a+b,0)||1;document.getElementById('zbar').innerHTML=j.zt.map((v,i)=>'<div title="'+ZN[i]+'" style="width:'+(100*v/tot)+'%;background:'+ZC[i]+'"></div>').join('');
 hist.push(j.d);if(hist.length>120)hist.shift();drawRadar(j);drawSpark();
}
async function poll(){try{const r=await fetch('/data',{cache:'no-store'});show(await r.json());fails=0}
 catch(e){if(++fails>3){const c=document.getElementById('conn');c.textContent='connection lost';c.className=''}}
 setTimeout(poll,250)}
poll();
</script></body></html>
)rawliteral";

void handleRoot() { server.send_P(200, "text/html", PAGE); }

void handleData() {
  uint32_t now = millis();
  float cl = -1; int ca = 0;
  for (int a = MIN_ANGLE; a <= MAX_ANGLE; a++)
    if (sweepMap[a] > 0 && (cl < 0 || sweepMap[a] < cl)) { cl = sweepMap[a]; ca = a; }

  String j;
  j.reserve(1400);
  j += "{\"a\":" + String(angle) + ",\"dir\":" + String(dir);
  j += ",\"d\":" + String(distNow < NO_ECHO_CM ? distNow : -1, 1);
  j += ",\"z\":" + String((int)zone) + ",\"lock\":" + String((LOCK_ON && zone == STEADY) ? "true" : "false");
  j += ",\"cl\":" + String(cl, 1) + ",\"ca\":" + String(ca);
  j += ",\"det\":" + String(detections) + ",\"sw\":" + String(sweeps / 2);
  j += ",\"pg\":" + String(pings) + ",\"ec\":" + String(echoes) + ",\"up\":" + String(now);
  j += ",\"zt\":[";
  for (int i = 0; i < 4; i++) { j += String(zoneMs[i] + (i == zone ? now - zoneSince : 0)); if (i < 3) j += ","; }
  j += "],\"min\":" + String(MIN_ANGLE) + ",\"map\":[";
  for (int a = MIN_ANGLE; a <= MAX_ANGLE; a++) { j += String((int)sweepMap[a]); if (a < MAX_ANGLE) j += ","; }
  j += "]}";
  server.send(200, "application/json", j);
}

// ================= setup / loop =================
void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);
  for (int a = 0; a <= 180; a++) sweepMap[a] = -1;

  ESP32PWM::allocateTimer(0);
  ESP32PWM::allocateTimer(1);
  ESP32PWM::allocateTimer(2);
  ESP32PWM::allocateTimer(3);
  radarServo.setPeriodHertz(50);
  radarServo.attach(SERVO_PIN, 500, 2400);

  WiFi.mode(WIFI_AP);
  WiFi.softAP(AP_SSID, AP_PASS);
  server.on("/", handleRoot);
  server.on("/data", handleData);
  server.begin();
  Serial.print("Dashboard: join ");  Serial.print(AP_SSID);
  Serial.print(" and open http://"); Serial.println(WiFi.softAPIP());

  radarServo.write(90);                 // self-test: centre + three chirps
  for (int i = 0; i < 3; i++) { beepBlocking(80); delay(80); }
  delay(300);
  radarServo.write(angle);
  delay(400);

  Serial.println("angle_deg,distance_cm,zone");
  lastPing = lastStep = zoneSince = millis();
}

void loop() {
  uint32_t now = millis();
  updateSensor(now);
  updateServo(now);
  updateBuzzer(now);
  serviceTone();
  server.handleClient();
}
