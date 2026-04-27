import { useState, useRef, useEffect } from "react";
const ce = React.createElement;

// ── Konstanten ────────────────────────────────────────────────────────────────
const BG="#12151f",BG2="#1a1e2e",BG3="#1f2437",BG4="#161926";
const BORDER="#2a2f45",BORDER2="#3a405a";
const TEXT="#e8e6df",TEXT2="#c8c4bc",MUTED="#5a6080",MUTED2="#8890b0";
const BLUE="#2c3e7a",BLUEL="#7090d0";
const GREEN="#27ae60",GREEND="#0d2a1a",GREENB="#1a5a30";
const ORANGE="#e67e22",RED="#c0392b";
const COLORS=["#c0392b","#7f8c8d","#2c3e7a","#27ae60","#e67e22","#8e44ad","#16a085"];
const STORE_KEY="ta_v14";
const BACKUP_KEY="ta_bk";

// ── Hilfsfunktionen ──────────────────────────────────────────────────────────
let _id=9000;
const uid=()=>"id_"+(++_id)+"_"+Date.now();
const todayIso=()=>new Date().toISOString().slice(0,10);
const isoToDe=i=>{const m=i&&i.match(/^(\d{4})-(\d{2})-(\d{2})$/);return m?m[3]+"."+m[2]+"."+m[1]:"";};
const deToIso=d=>{const m=d&&d.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);return m?m[3]+"-"+m[2]+"-"+m[1]:"";};
const titleDate=t=>{const m=t&&t.match(/(\d{2}\.\d{2}\.\d{4})/);return m?m[1]:"";};
const extractDate=t=>{
  const r=t&&t.match(/(\d{1,2})[\u2013\-]\d{1,2}\.(\d{1,2})\.(\d{4})/);
  if(r)return r[3]+"-"+r[2].padStart(2,"0")+"-"+r[1].padStart(2,"0");
  const m=t&&t.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  return m?m[3]+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0"):null;
};
const isDue=t=>{const d=extractDate(t);return !!d&&d<=todayIso();};
const fmtTs=ts=>{if(!ts)return"-";return new Date(ts).toLocaleString("de-DE",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"});};

// ── Storage ──────────────────────────────────────────────────────────────────
async function storeSave(data){
  const json=JSON.stringify(data);
  const ts=Date.now();
  try{
    const raw=localStorage.getItem(BACKUP_KEY);
    const bk=raw?JSON.parse(raw):[];
    bk.unshift({ts,data});
    bk.splice(10);
    localStorage.setItem(BACKUP_KEY,JSON.stringify(bk));
  }catch(e){}
  try{if(window.storage){await window.storage.set(STORE_KEY,json,false);return "storage";}}catch(e){}
  try{localStorage.setItem(STORE_KEY,json);return "local";}catch(e){}
  return "none";
}
async function storeLoad(){
  try{if(window.storage){const r=await window.storage.get(STORE_KEY,false);if(r&&r.value)return JSON.parse(r.value);}}catch(e){}
  try{const s=localStorage.getItem(STORE_KEY);if(s)return JSON.parse(s);}catch(e){}
  return null;
}
function loadBackups(){
  try{const r=localStorage.getItem(BACKUP_KEY);return r?JSON.parse(r):[];}catch(e){return [];}
}

// ── Daten-Logik ──────────────────────────────────────────────────────────────
function sortS3(ss){
  return ss.map(s=>{
    if(s.id!=="s3")return s;
    return Object.assign({},s,{items:[...s.items].sort((a,b)=>{
      const da=extractDate(a.text)||"9999";
      const db=extractDate(b.text)||"9999";
      return da.localeCompare(db);
    })});
  });
}
function applyDateFix(ss){
  const de=isoToDe(todayIso());
  return ss.map(s=>{
    if(s.id!=="s1"&&s.id!=="s2")return s;
    const old=titleDate(s.title);
    return(old&&old!==de)?Object.assign({},s,{title:s.title.replace(old,de)}):s;
  });
}
function applyAutoMove(ss){
  const s3=ss.find(s=>s.id==="s3"),s1=ss.find(s=>s.id==="s1");
  if(!s3||!s1)return ss;
  const due=s3.items.filter(i=>isDue(i.text));
  if(!due.length)return ss;
  const ex=new Set(s1.items.map(i=>i.id));
  const add=due.filter(i=>!ex.has(i.id));
  if(!add.length)return ss;
  return ss.map(s=>{
    if(s.id==="s3")return Object.assign({},s,{items:s3.items.filter(i=>!isDue(i.text))});
    if(s.id==="s1")return Object.assign({},s,{items:s1.items.concat(add)});
    return s;
  });
}
const prepare=ss=>applyDateFix(sortS3(applyAutoMove(ss)));

// ── Stammdaten ────────────────────────────────────────────────────────────────
const INIT=[
  {id:"s1",title:isoToDe(todayIso())+" - Prio 1",color:"#c0392b",items:[
    {id:"i1",text:"Erntemaschine"},{id:"i2",text:"ILB anrufen Antrag einreichen"},
    {id:"i3",text:"Hunde Bilder"},{id:"i4",text:"Shop ueberarbeiten"},
    {id:"i5",text:"Maximilian Prime klaeren"},
    {id:"i6",text:"Helgert anrufen: Klaerung Sichtbarkeit AMAZON / Gruppenartikel"},
    {id:"i7",text:"Jeden Mi und Sa Transport beantragen"},
    {id:"i8",text:"Steuerbuero anrufen: Gewinn / AFA"},
    {id:"i9",text:"Arbeitsplaene fuer alle Mitarbeiter erstellen"},
    {id:"i10",text:"Anmeldung Wochenendmaerkte"},
    {id:"i11",text:"Wehmhoff Angebot Heizung Umbau"},
    {id:"i12",text:"Gartenwasser LWG pruefen"},
    {id:"i13",text:"Kruse Angebot besprechen"},
    {id:"i14",text:"Letzten drei Rechnungen Heizung Sielower Strasse pruefen"},
    {id:"i15",text:"Angebot Design ueberarbeiten - schlechte Zeichnung und Bilder austauschen"},
    {id:"i16",text:"Mathias Maerkisch: Vertrag Verein, Mietvertrag Sielower, Urlaubsregelung, Arbeitszeiten"},
    {id:"i17",text:"Readly kuendigen"},{id:"i18",text:"Spremberg Wochenmarkt"},
    {id:"i19",text:"Holzbohlen anrufen"},{id:"i20",text:"Reklamation Kuehlschrank"},
    {id:"i21",text:"Steuerberater Immobilien Frau Haeussler"},
    {id:"i22",text:"Sorten testen auf THC"},{id:"i23",text:"Wandplatten mit Motiv bestellen"},
    {id:"i24",text:"Kuchenbleche und Kuchenwagen bestellen"},
    {id:"i25",text:"Oberlicht LED fuer Werkstatt bestellen"},
    {id:"i26",text:"Bleche breit und schmal suchen"},
    {id:"i27",text:"Maximilian Herzig Problem Prime klaeren"},
    {id:"i28",text:"Mit Jens Pieska Termin vereinbaren - Container CSC Ohorn"},
    {id:"i29",text:"Mitglieds Marken Neuzelle abholen"},
    {id:"i30",text:"Anhaenger nach Potsdam"},
  ]},
  {id:"s2",title:isoToDe(todayIso())+" - ohne Prio",color:"#7f8c8d",items:[
    {id:"j1",text:"Arbeitsvertraege Forizs, Maerkisch, Sillack"},
    {id:"j2",text:"Stromvertrag"},{id:"j3",text:"Rentenanfragen"},
    {id:"j4",text:"Martin Chargen"},{id:"j5",text:"Licht an Treppe einstellen"},
    {id:"j6",text:"Videoueberwachung"},{id:"j7",text:"Telefon Garantie"},
    {id:"j8",text:"Auswertung Markt + WM"},{id:"j9",text:"Installation Greilich"},
    {id:"j10",text:"Rechnungen AL"},{id:"j11",text:"Sparkasse Fussmatten"},
    {id:"j12",text:"Foto Schaedlinge"},{id:"j13",text:"Mail Bewaesserung"},
    {id:"j14",text:"Wasserrohr abdichten"},{id:"j15",text:"Baeckerei Braun / Wilde Luebbenau"},
    {id:"j16",text:"Maschinen katalogisieren und zum Verkauf anbieten"},
  ]},
  {id:"s3",title:"Weitere Termine",color:"#2c3e7a",items:[
    {id:"k1",text:"18.-20.04.2026 - Prio 1 - Back Messe Dresden"},
    {id:"k1b",text:"18.04.2026 - Abrechnung CSC"},
    {id:"k2",text:"20.04.2026 - 15:00 Uhr Doreen Tanabene"},
    {id:"k3",text:"20.04.2026 - 16:00 Uhr Goerlitzer Park / Pamukkale Treffen Cannabisvereine"},
    {id:"k4",text:"21.04.2026 - 08:30 Uhr Bewerberin Ines Krueger"},
    {id:"k5",text:"22.04.2026 - 13:00 Uhr Gerichtsverhandlung Martin Werner Mining"},
    {id:"k6",text:"22.04.2026 - 15:00 Uhr Carola"},
    {id:"k7",text:"23.04.2026 - 11:20 Pauline Gericht Betreuung Mutti"},
    {id:"k8",text:"25.04.2026 - Markt Radeberg"},
    {id:"k9",text:"25.04.2026 - 19:00 Uhr Geburtstagsfeier Philipp Gaertner Gladehouse"},
    {id:"k10",text:"29.04.2026 - Prio 1 - Vor Ort Kontrolle ILB"},
    {id:"k11",text:"02.-03.05.2026 - Bad Muskau Troedelmarkt"},
    {id:"k12",text:"03.05.2026 - Fruehlingsmarkt Beeskow"},
    {id:"k13",text:"07.05.2026 - 09:30 Uhr - Prio 1 - Kontrolle Behoerde CSC"},
    {id:"k14",text:"18.-24.05.2026 - Mattis Urlaub"},
    {id:"k15",text:"20.05.2026 - 15:00 Uhr Carola"},
    {id:"k16",text:"30.05.2026 - Metallica Berlin"},
    {id:"k17",text:"08.-13.06.2026 - Manon Urlaub"},
    {id:"k18",text:"10.06.2026 - Beratungseinsatz Mutti Pflegedienst"},
    {id:"k19",text:"17.06.2026 - 15:00 Uhr Carola"},
    {id:"k20",text:"01.07.2026 - Foo Fighters Berlin Olympiastadion"},
    {id:"k21",text:"01.-03.09.2026 - Sonderposten Messe Koeln IAW"},
    {id:"k22",text:"10.11.2026 - TradingView kuendigen"},
  ]},
];

// ── UI-Bausteine ──────────────────────────────────────────────────────────────
function Btn(p){
  return ce("button",{onClick:p.disabled?undefined:p.onClick,style:Object.assign({
    fontFamily:"'Barlow',sans-serif",fontWeight:600,fontSize:p.sm?11:13,
    borderRadius:6,padding:p.sm?"5px 9px":"9px 14px",
    cursor:p.disabled?"default":"pointer",opacity:p.disabled?0.4:1,
    border:p.brd?"1px solid "+p.brd:"none",
    background:p.bg||BLUE,color:p.col||"#fff",
    width:p.full?"100%":undefined,flexShrink:0
  },p.style||{})},p.children);
}
function Ov(p){return ce("div",{style:{position:"fixed",top:0,right:0,bottom:0,left:0,background:"rgba(8,10,18,.93)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9999,padding:16}},p.children);}
function Card(p){return ce("div",{style:{background:BG3,border:"1px solid "+BORDER2,borderRadius:12,padding:24,width:"100%",maxWidth:p.wide?560:490,boxShadow:"0 24px 64px rgba(0,0,0,.85)"}},p.children);}
function CT(p){return ce("div",{style:{fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:17,letterSpacing:".06em",textTransform:"uppercase",color:TEXT,marginBottom:16}},p.text);}
function MR(p){return ce("div",{style:{display:"flex",justifyContent:"flex-end",gap:8,marginTop:16}},p.children);}
function Lbl(p){return ce("div",{style:{fontSize:11,color:MUTED,letterSpacing:".06em",textTransform:"uppercase",marginBottom:5,marginTop:12}},p.text);}
function TI(p){return ce("input",{type:p.type||"text",value:p.value,onChange:p.onChange,placeholder:p.ph,style:{width:"100%",background:BG,border:"1px solid "+BORDER2,borderRadius:6,padding:"9px 12px",color:TEXT,fontSize:13,outline:"none",colorScheme:"dark",fontFamily:"'Barlow',sans-serif"}});}

// ── TerminModal ───────────────────────────────────────────────────────────────
function TerminModal(p){
  const parseEx=text=>{
    if(!text)return{date:"",time:"",desc:""};
    const mT=text.match(/^(\d{1,2}\.\d{1,2}\.\d{4})\s*[-\u2013]?\s*(\d{2}:\d{2})\s*(?:Uhr\s*)?(.*)/s);
    if(mT){const d=mT[1].split(".");return{date:d[2]+"-"+d[1].padStart(2,"0")+"-"+d[0].padStart(2,"0"),time:mT[2],desc:mT[3].trim()};}
    const mD=text.match(/^(\d{1,2}\.\d{1,2}\.\d{4})\s*[-\u2013]?\s*(.*)/s);
    if(mD){const d=mD[1].split(".");return{date:d[2]+"-"+d[1].padStart(2,"0")+"-"+d[0].padStart(2,"0"),time:"",desc:mD[2].trim()};}
    return{date:"",time:"",desc:text};
  };
  const init=parseEx(p.defaultValue);
  const [date,setDate]=useState(init.date);
  const [allDay,setAllDay]=useState(!init.time);
  const [time,setTime]=useState(init.time||"09:00");
  const [desc,setDesc]=useState(init.desc);
  const ref=useRef();
  useEffect(()=>{setTimeout(()=>ref.current&&ref.current.focus(),50);},[]);
  const buildText=()=>{
    if(!date&&!desc.trim())return"";
    const d=date?date.split("-"):null;
    const ds=d?parseInt(d[2])+"."+parseInt(d[1])+"."+d[0]:"";
    if(ds&&!allDay)return(ds+" - "+time+" Uhr "+desc).trim();
    if(ds)return(ds+" "+desc).trim();
    return desc.trim();
  };
  const inp={width:"100%",background:BG,border:"1px solid "+BORDER2,borderRadius:5,padding:"8px 10px",color:TEXT,fontSize:13,outline:"none",colorScheme:"dark",fontFamily:"'Barlow',sans-serif"};
  const preview=buildText();
  return ce(Ov,null,ce(Card,null,
    ce(CT,{text:p.defaultValue?"Termin bearbeiten":"Neuer Termin"}),
    ce("div",{style:{display:"flex",gap:8,marginBottom:4,alignItems:"flex-end"}},
      ce("div",{style:{flex:1}},
        ce(Lbl,{text:"Datum"}),
        ce("input",{type:"date",value:date,onChange:e=>setDate(e.target.value),style:Object.assign({},inp,{colorScheme:"dark"})})
      ),
      ce("div",{style:{paddingBottom:2}},
        ce("label",{style:{display:"flex",alignItems:"center",gap:6,cursor:"pointer",fontSize:12,
          color:allDay?"#7ec850":"#8890b0",background:allDay?"#0d2a1a":"#1a1e30",
          border:"1px solid "+(allDay?"#3a6a20":"#3a405a"),borderRadius:5,padding:"7px 10px",whiteSpace:"nowrap"}},
          ce("input",{type:"checkbox",checked:allDay,onChange:e=>setAllDay(e.target.checked),style:{accentColor:GREEN,width:13,height:13}}),
          "Ganztaegig"
        )
      ),
      !allDay&&ce("div",{style:{width:100}},
        ce(Lbl,{text:"Uhrzeit"}),
        ce("input",{type:"time",value:time,onChange:e=>setTime(e.target.value),style:Object.assign({},inp,{colorScheme:"dark"})})
      )
    ),
    ce(Lbl,{text:"Beschreibung"}),
    ce("textarea",{ref,value:desc,onChange:e=>setDesc(e.target.value),rows:3,placeholder:"z.B. Arzttermin, Meeting...",
      style:{width:"100%",background:BG,border:"1px solid "+BORDER2,borderRadius:5,padding:"9px 11px",color:TEXT,fontSize:13,outline:"none",resize:"none",lineHeight:1.5,fontFamily:"'Barlow',sans-serif"}}),
    preview&&ce("div",{style:{marginTop:8,fontSize:11,color:"#6a7090",background:BG,padding:"6px 10px",borderRadius:4,fontFamily:"monospace"}},preview),
    ce(MR,null,
      ce(Btn,{col:MUTED2,bg:"transparent",brd:BORDER2,onClick:p.onCancel},"Abbrechen"),
      ce(Btn,{onClick:()=>{const t=buildText();if(t)p.onConfirm(t);}},"Speichern")
    )
  ));
}

// ── TextModal ─────────────────────────────────────────────────────────────────
function TextModal(p){
  const [v,setV]=useState(p.def||"");
  const ref=useRef();
  useEffect(()=>{setTimeout(()=>ref.current&&ref.current.focus(),60);},[]);
  return ce(Ov,null,ce(Card,null,
    ce(CT,{text:p.title}),
    ce("textarea",{ref,value:v,onChange:e=>setV(e.target.value),rows:3,
      style:{width:"100%",background:BG,border:"1px solid "+BORDER2,borderRadius:6,padding:"9px 12px",color:TEXT,fontSize:14,outline:"none",resize:"none",lineHeight:1.5,fontFamily:"'Barlow',sans-serif"}}),
    ce(MR,null,
      ce(Btn,{col:MUTED2,bg:"transparent",brd:BORDER2,onClick:p.onCancel},"Abbrechen"),
      ce(Btn,{onClick:()=>v.trim()&&p.onOk(v.trim())},"OK")
    )
  ));
}

// ── SecModal ──────────────────────────────────────────────────────────────────
function SecModal(p){
  const sec=p.sec;
  const oldDe=titleDate(sec.title);
  const [title,setTitle]=useState(sec.title);
  const [iso,setIso]=useState(deToIso(oldDe));
  const [upd,setUpd]=useState(true);
  const onDate=v=>{setIso(v);if(v&&oldDe)setTitle(t=>t.replace(oldDe,isoToDe(v)));};
  const save=()=>{
    if(!title.trim())return;
    const nDe=isoToDe(iso);
    const items=(upd&&oldDe&&nDe&&oldDe!==nDe)?sec.items.map(i=>Object.assign({},i,{text:i.text.split(oldDe).join(nDe)})):sec.items;
    p.onOk({title:title.trim(),items});
  };
  const cnt=(oldDe&&isoToDe(iso)&&oldDe!==isoToDe(iso))?sec.items.filter(i=>i.text.includes(oldDe)).length:0;
  return ce(Ov,null,ce(Card,null,
    ce(CT,{text:"Abschnitt bearbeiten"}),
    ce(Lbl,{text:"Bezeichnung"}),ce(TI,{value:title,onChange:e=>setTitle(e.target.value)}),
    ce(Lbl,{text:"Datum"}),ce(TI,{type:"date",value:iso,onChange:e=>onDate(e.target.value)}),
    cnt>0&&ce("label",{style:{display:"flex",alignItems:"center",gap:9,marginTop:12,cursor:"pointer",fontSize:13,color:MUTED2}},
      ce("input",{type:"checkbox",checked:upd,onChange:e=>setUpd(e.target.checked),style:{accentColor:BLUE}}),
      "Datum in "+cnt+" Eintraegen auf ",ce("strong",{style:{color:TEXT,marginLeft:3}},isoToDe(iso))," aendern"
    ),
    ce(MR,null,
      ce(Btn,{col:MUTED2,bg:"transparent",brd:BORDER2,onClick:p.onCancel},"Abbrechen"),
      ce(Btn,{onClick:save},"Speichern")
    )
  ));
}

// ── ExportModal ───────────────────────────────────────────────────────────────
function ExportModal(p){
  const [tab,setTab]=useState("sync");
  const [ok,setOk]=useState(false);
  const syncCode=JSON.stringify(p.sections);
  const lines=["19. Termine",""];
  p.sections.forEach(s=>{lines.push(s.title);s.items.forEach(i=>lines.push("  - "+i.text));lines.push("");});
  const textExport=lines.join("\n");
  const copy=async text=>{try{await navigator.clipboard.writeText(text);setOk(true);setTimeout(()=>setOk(false),2500);}catch(e){}};
  return ce(Ov,null,ce(Card,{wide:true},
    ce(CT,{text:"Export"}),
    ce("div",{style:{display:"flex",gap:6,marginBottom:14}},
      [["sync","Sync-Code"],["text","Text"]].map(([t,l])=>
        ce("button",{key:t,onClick:()=>{setTab(t);setOk(false);},style:{flex:1,padding:"8px",borderRadius:5,cursor:"pointer",border:"none",fontFamily:"'Barlow',sans-serif",fontWeight:600,fontSize:12,background:tab===t?"#2c3e7a":"#1a1e30",color:tab===t?"#fff":"#5a6080"}},l)
      )
    ),
    tab==="sync"&&ce("div",null,
      ce("p",{style:{fontSize:12,color:MUTED2,marginBottom:10,lineHeight:1.6}},
        "Diesen Code ueber ",ce("strong",{style:{color:TEXT}},"Laden > Code einfuegen")," auf anderem Geraet einlesen."
      ),
      ce("div",{style:{background:"#0d1018",border:"1px solid "+BORDER2,borderRadius:5,padding:10,fontSize:11,color:"#6a7090",fontFamily:"monospace",lineHeight:1.4,wordBreak:"break-all",maxHeight:140,overflowY:"auto",cursor:"pointer"},onClick:e=>{const r=document.createRange();r.selectNodeContents(e.currentTarget);window.getSelection().removeAllRanges();window.getSelection().addRange(r);}},syncCode),
      ce("p",{style:{fontSize:11,color:MUTED,marginTop:5,marginBottom:12}},"Antippen um alles auszuwaehlen"),
      ce(Btn,{full:true,bg:ok?GREEND:BLUE,col:ok?GREEN:"#fff",brd:ok?GREENB:undefined,onClick:()=>copy(syncCode)},ok?"Kopiert!":"Sync-Code kopieren")
    ),
    tab==="text"&&ce("div",null,
      ce("textarea",{readOnly:true,value:textExport,rows:8,onClick:e=>e.target.select(),
        style:{width:"100%",background:BG,border:"1px solid "+BORDER2,borderRadius:5,padding:"9px 11px",color:MUTED2,fontSize:11,outline:"none",resize:"none",fontFamily:"monospace"}}),
      ce("p",{style:{fontSize:11,color:MUTED,marginTop:5,marginBottom:12}},"Antippen um alles auszuwaehlen"),
      ce(Btn,{full:true,bg:ok?GREEND:BLUE,col:ok?GREEN:"#fff",brd:ok?GREENB:undefined,onClick:()=>copy(textExport)},ok?"Kopiert!":"Text kopieren")
    ),
    ce(MR,null,ce(Btn,{col:MUTED2,bg:"transparent",brd:BORDER2,onClick:p.onClose},"Schliessen"))
  ));
}

// ── LoadModal ─────────────────────────────────────────────────────────────────
function LoadModal(p){
  const [paste,setPaste]=useState("");
  const [err,setErr]=useState("");
  const [tab,setTab]=useState("backup");
  const backups=loadBackups();
  const tryPaste=()=>{
    try{const d=JSON.parse(paste.trim());if(!Array.isArray(d))throw new Error();p.onLoad(d);}
    catch(e){setErr("Ungueltiger Code");}
  };
  return ce(Ov,null,ce(Card,{wide:true},
    ce(CT,{text:"Daten laden"}),
    ce("div",{style:{display:"flex",gap:6,marginBottom:14}},
      [["backup","Backups ("+backups.length+")"],["paste","Code einfuegen"]].map(([t,l])=>
        ce("button",{key:t,onClick:()=>{setTab(t);setErr("");},style:{flex:1,padding:"8px",borderRadius:5,cursor:"pointer",border:"none",fontFamily:"'Barlow',sans-serif",fontWeight:600,fontSize:12,background:tab===t?"#2c3e7a":"#1a1e30",color:tab===t?"#fff":"#5a6080"}},l)
      )
    ),
    tab==="backup"&&ce("div",null,
      backups.length===0&&ce("p",{style:{fontSize:13,color:MUTED,textAlign:"center",padding:"20px 0"}},"Keine Backups vorhanden"),
      backups.length>0&&ce("div",{style:{display:"flex",flexDirection:"column",gap:6,maxHeight:300,overflowY:"auto"}},
        backups.map((b,i)=>{
          const total=b.data?b.data.reduce((a,s)=>a+(s.items&&s.items.length||0),0):0;
          return ce("div",{key:i,onClick:()=>b.data&&p.onLoad(b.data),style:{border:"1px solid "+BORDER2,borderRadius:6,padding:"10px 14px",cursor:"pointer",background:BG4}},
            ce("div",{style:{display:"flex",alignItems:"center",gap:8}},
              ce("span",{style:{fontSize:10,background:"#2a1e08",borderRadius:10,padding:"1px 8px",color:ORANGE}},
                i===0?"Aktuell":"Backup "+(i+1)
              ),
              ce("span",{style:{fontSize:12,color:GREEN,fontWeight:600}},fmtTs(b.ts)),
              ce("span",{style:{fontSize:11,color:MUTED,marginLeft:"auto"}},total+" Eintraege")
            )
          );
        })
      )
    ),
    tab==="paste"&&ce("div",null,
      ce("p",{style:{fontSize:12,color:MUTED2,marginBottom:10,lineHeight:1.6}},"Sync-Code aus einer anderen App-Instanz einfuegen:"),
      ce("textarea",{value:paste,onChange:e=>{setPaste(e.target.value);setErr("");},rows:6,placeholder:"Code hier einfuegen...",
        style:{width:"100%",background:BG,border:"1px solid "+(err?RED:BORDER2),borderRadius:5,padding:"9px 11px",color:TEXT,fontSize:11,outline:"none",resize:"none",fontFamily:"monospace"}}),
      err&&ce("div",{style:{fontSize:12,color:RED,marginTop:6}},err),
      ce("div",{style:{marginTop:12,display:"flex",justifyContent:"flex-end",gap:8}},
        ce(Btn,{col:MUTED2,bg:"transparent",brd:BORDER2,onClick:p.onClose},"Abbrechen"),
        ce(Btn,{onClick:tryPaste,disabled:!paste.trim()},"Laden")
      )
    ),
    tab==="backup"&&ce(MR,null,ce(Btn,{col:MUTED2,bg:"transparent",brd:BORDER2,onClick:p.onClose},"Schliessen"))
  ));
}

// ── Item ──────────────────────────────────────────────────────────────────────
function Item(p){
  const [h,setH]=useState(false);
  const due=p.onToPrio&&isDue(p.item.text);
  const renderText=text=>{
    const m=text.match(/(\d{1,2}\.\d{1,2}\.\d{4})/);
    if(!m)return text;
    const today=isoToDe(todayIso());
    const isT=m[1]===today;
    const parts=text.split(m[1]);
    return ce("span",null,parts[0],ce("span",{style:{color:isT?GREEN:BLUEL,fontWeight:600,fontSize:13}},m[1]),parts.slice(1).join(m[1]));
  };
  return ce("div",{
    style:{display:"flex",alignItems:"flex-start",gap:12,padding:"10px 18px",transition:"background .12s",
      background:due?"#1e1810":h?"#252a3d":"transparent",
      borderLeft:due?"3px solid "+ORANGE:"3px solid transparent"},
    onMouseEnter:()=>setH(true),onMouseLeave:()=>setH(false)
  },
    ce("div",{style:{width:8,height:8,borderRadius:"50%",flexShrink:0,marginTop:6,opacity:.8,background:due?ORANGE:p.color}}),
    ce("div",{style:{flex:1,fontSize:15,lineHeight:1.55,color:due?"#f0d090":TEXT2}},renderText(p.item.text)),
    due&&!h&&ce("span",{style:{color:ORANGE,fontSize:12,flexShrink:0}},"●"),
    h&&ce("div",{style:{display:"flex",gap:3,alignItems:"center",flexShrink:0}},
      due&&p.onToPrio&&ce("button",{style:{background:"#2a1e08",border:"1px solid "+ORANGE,borderRadius:5,color:ORANGE,fontSize:12,fontWeight:600,padding:"3px 8px",cursor:"pointer"},onClick:p.onToPrio},"Prio 1"),
      p.onToS1&&ce("button",{style:{background:"#1a2240",border:"1px solid "+BLUE,borderRadius:5,color:BLUEL,fontSize:12,fontWeight:600,padding:"3px 8px",cursor:"pointer"},onClick:p.onToS1},"Prio 1"),
      !p.first&&ce("button",{style:L.ib,onClick:p.onUp},"nach oben"),
      !p.last&&ce("button",{style:L.ib,onClick:p.onDown},"nach unten"),
      ce("button",{style:L.ib,onClick:p.onEdit},"bearbeiten"),
      ce("button",{style:Object.assign({},L.ib,{color:RED}),onClick:p.onDel},"loeschen")
    )
  );
}

// ── Section ───────────────────────────────────────────────────────────────────
function Section(p){
  const sec=p.sec;
  const [col,setCol]=useState(false);
  const [eItem,setEItem]=useState(null);
  const [aItem,setAItem]=useState(false);
  const [eSec,setESec]=useState(false);
  const si=items=>p.onUpdate(Object.assign({},sec,{items}));
  const up=i=>{const a=sec.items.slice();const t=a[i-1];a[i-1]=a[i];a[i]=t;si(a);};
  const dn=i=>{const a=sec.items.slice();const t=a[i];a[i]=a[i+1];a[i+1]=t;si(a);};
  return ce("div",{style:{background:BG2,border:"1px solid "+BORDER,borderRadius:8,marginBottom:10,overflow:"hidden"}},
    ce("div",{style:{display:"flex",alignItems:"center",gap:10,padding:"12px 18px",borderLeft:"5px solid "+sec.color,background:BG3,userSelect:"none"}},
      ce("button",{style:L.cb,onClick:()=>setCol(c=>!c)},col?"auf":"zu"),
      ce("div",{style:{flex:1,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:700,fontSize:17,letterSpacing:".05em",textTransform:"uppercase",color:TEXT,cursor:"pointer",display:"flex",alignItems:"center",gap:9},onClick:()=>setCol(c=>!c)},
        sec.title,
        ce("span",{style:{background:BG4,borderRadius:10,padding:"2px 10px",fontSize:12,fontWeight:500,color:MUTED2,textTransform:"none",letterSpacing:0}},sec.items.length)
      ),
      ce("button",{style:L.ib,onClick:()=>setESec(true)},"bearbeiten"),
      ce("button",{style:Object.assign({},L.ib,{color:RED}),onClick:()=>p.onDelete(sec.id)},"loeschen")
    ),
    !col&&ce("div",{style:{padding:"6px 0 2px"}},
      sec.items.map((item,i)=>ce(Item,{
        key:item.id,item,color:sec.color,first:i===0,last:i===sec.items.length-1,
        onEdit:()=>setEItem(item),onDel:()=>si(sec.items.filter(x=>x.id!==item.id)),
        onUp:()=>up(i),onDown:()=>dn(i),
        onToPrio:p.onToPrio?()=>p.onToPrio(item):null,
        onToS1:p.onToS1?()=>p.onToS1(item):null
      })),
      ce("button",{style:L.add,onClick:()=>setAItem(true)},"+ Eintrag hinzufuegen")
    ),
    eItem&&ce(TerminModal,{defaultValue:eItem.text,
      onConfirm:t=>{si(sec.items.map(x=>x.id===eItem.id?Object.assign({},x,{text:t}):x));setEItem(null);},
      onCancel:()=>setEItem(null)}),
    aItem&&ce(TerminModal,{
      onConfirm:t=>{si(sec.items.concat([{id:uid(),text:t}]));setAItem(false);},
      onCancel:()=>setAItem(false)}),
    eSec&&ce(SecModal,{sec,
      onOk:({title,items})=>{p.onUpdate(Object.assign({},sec,{title,items}));setESec(false);},
      onCancel:()=>setESec(false)})
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App(){
  const [sections,setSections]=useState(null);
  const [saveMsg,setSaveMsg]=useState("");
  const [showLoad,setShowLoad]=useState(false);
  const [showExport,setShowExport]=useState(false);
  const [addSec,setAddSec]=useState(false);
  const [q,setQ]=useState("");
  const [moved,setMoved]=useState(0);
  const [dated,setDated]=useState(false);
  const [backups,setBackups]=useState([]);
  const firstRef=useRef(true);
  const saveTimer=useRef(null);

  // CSS
  useEffect(()=>{
    if(document.getElementById("ta-css"))return;
    const s=document.createElement("style");
    s.id="ta-css";
    s.textContent="*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}"
      +"html,body{background:#12151f;min-height:100%;overflow-y:auto;}"
      +"::-webkit-scrollbar{width:6px;}::-webkit-scrollbar-track{background:#12151f;}"
      +"::-webkit-scrollbar-thumb{background:#3a405a;border-radius:3px;}"
      +"button{cursor:pointer;-webkit-tap-highlight-color:transparent;}"
      +"textarea,input{font-family:'Barlow',sans-serif;}textarea{resize:none;}"
      +"input::placeholder{color:#4a506a;}";
    document.head.appendChild(s);
    const l=document.createElement("link");
    l.rel="stylesheet";
    l.href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@600;700&display=swap";
    document.head.appendChild(l);
  },[]);

  // Laden beim Start
  useEffect(()=>{
    setBackups(loadBackups());
    storeLoad().then(d=>{
      setSections(prepare(d&&Array.isArray(d)&&d.length>0?d:INIT));
      firstRef.current=false;
    });
    const t=setInterval(()=>setSections(ss=>ss?prepare(ss):ss),3600000);
    return()=>clearInterval(t);
  },[]);

  // Auto-Save
  useEffect(()=>{
    if(firstRef.current||!sections)return;
    if(saveTimer.current)clearTimeout(saveTimer.current);
    setSaveMsg("saving");
    saveTimer.current=setTimeout(async()=>{
      await storeSave(sections);
      setBackups(loadBackups());
      setSaveMsg("saved");
      setTimeout(()=>setSaveMsg(""),2500);
    },600);
  },[sections]);

  const handleLoad=data=>{
    firstRef.current=true;
    setSections(prepare(data));
    storeSave(data).then(()=>setBackups(loadBackups()));
    setShowLoad(false);
    setSaveMsg("saved");setTimeout(()=>setSaveMsg(""),2500);
  };

  const upSec=u=>setSections(ss=>sortS3(ss.map(s=>s.id===u.id?u:s)));
  const delSec=id=>setSections(ss=>ss.filter(s=>s.id!==id));
  const addNew=t=>{setSections(ss=>ss.concat([{id:uid(),title:t,color:COLORS[ss.length%COLORS.length],items:[]}]));setAddSec(false);};
  const toPrio1=item=>setSections(ss=>sortS3(ss.map(s=>{
    if(s.id==="s3")return Object.assign({},s,{items:s.items.filter(i=>i.id!==item.id)});
    if(s.id==="s1")return Object.assign({},s,{items:s.items.concat([item])});
    return s;
  })));
  const toS1fromS2=item=>setSections(ss=>ss.map(s=>{
    if(s.id==="s2")return Object.assign({},s,{items:s.items.filter(i=>i.id!==item.id)});
    if(s.id==="s1")return Object.assign({},s,{items:s.items.concat([item])});
    return s;
  }));
  const moveAllDue=()=>{
    if(!sections)return;
    const nx=sortS3(applyAutoMove(sections));
    const n=(sections.find(s=>s.id==="s3")||{items:[]}).items.length-(nx.find(s=>s.id==="s3")||{items:[]}).items.length;
    setSections(nx);setMoved(n===0?-1:n);setTimeout(()=>setMoved(0),3000);
  };
  const datesToday=()=>{
    if(!sections)return;
    const de=isoToDe(todayIso());
    setSections(ss=>ss.map(s=>{
      if(s.id!=="s1"&&s.id!=="s2")return s;
      const old=titleDate(s.title);
      const updTitle=old&&old!==de?Object.assign({},s,{title:s.title.replace(old,de)}):s;
      if(s.id==="s1"){
        return Object.assign({},updTitle,{items:s.items.map(i=>{
          const newText=i.text.replace(/\d{1,2}\.\d{1,2}\.\d{4}/g,match=>{
            const parts=match.split(".");
            const iso=parts[2]+"-"+parts[1].padStart(2,"0")+"-"+parts[0].padStart(2,"0");
            if(iso===extractDate(i.text))return de;
            return match;
          });
          return Object.assign({},i,{text:newText});
        })});
      }
      return updTitle;
    }));
    setDated(true);setTimeout(()=>setDated(false),2500);
  };

  if(!sections)return ce("div",{style:{position:"fixed",top:0,right:0,bottom:0,left:0,background:BG,display:"flex",alignItems:"center",justifyContent:"center",color:MUTED,fontFamily:"'Barlow',sans-serif"}},"Laden...");

  const stCol=saveMsg==="saved"?GREEN:saveMsg==="saving"?BLUEL:MUTED;
  const filtered=q.trim()
    ?sections.map(s=>Object.assign({},s,{items:s.items.filter(i=>i.text.toLowerCase().includes(q.toLowerCase()))})).filter(s=>s.items.length>0)
    :sections;
  const total=sections.reduce((a,s)=>a+s.items.length,0);

  return ce("div",{style:{fontFamily:"'Barlow',sans-serif",background:BG,minHeight:"100vh",color:TEXT,overflowY:"auto"}},

    // Header
    ce("div",{style:{background:BG2,borderBottom:"1px solid "+BORDER,padding:"12px 18px",position:"sticky",top:0,zIndex:10}},
      ce("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,marginBottom:10}},
        ce("div",null,
          ce("div",{style:{fontFamily:"'Barlow Condensed',sans-serif",fontSize:11,color:MUTED,letterSpacing:".15em",textTransform:"uppercase"}},"19."),
          ce("div",{style:{fontFamily:"'Barlow Condensed',sans-serif",fontSize:30,fontWeight:700,letterSpacing:".06em",color:"#fff",lineHeight:1}},"TERMINE"),
          ce("div",{style:{fontSize:11,color:stCol,marginTop:3,transition:"color .3s"}},
            saveMsg==="saving"?"Speichern...":saveMsg==="saved"?"Gespeichert":total+" Eintraege"
          )
        ),
        ce("input",{style:{background:"#252a3d",border:"1px solid "+BORDER2,borderRadius:6,padding:"9px 14px",color:TEXT,fontSize:14,width:190,outline:"none",flexShrink:0},placeholder:"Suchen ...",value:q,onChange:e=>setQ(e.target.value)})
      ),
      ce("div",{style:{display:"flex",alignItems:"center",gap:7,flexWrap:"wrap"}},
        ce(Btn,{col:MUTED2,bg:"transparent",brd:BORDER2,onClick:()=>setShowLoad(true)},"Laden ("+backups.length+")"),
        ce(Btn,{col:MUTED2,bg:"transparent",brd:BORDER2,onClick:()=>setShowExport(true)},"Export"),
        ce(Btn,{
          col:moved===-1?GREEN:moved>0?GREEN:ORANGE,
          bg:moved===-1?GREEND:moved>0?GREEND:"#2a1e08",
          brd:moved===-1?GREENB:moved>0?GREENB:ORANGE,
          onClick:moveAllDue
        },moved===-1?"Nichts faellig":moved>0?moved+" verschoben":"Faellige nach Prio 1"),
        ce(Btn,{col:dated?GREEN:BLUEL,bg:dated?GREEND:"#1a2240",brd:dated?GREENB:"#3a5080",onClick:datesToday},dated?"Aktualisiert":"Datum Heute"),
        ce(Btn,{onClick:()=>setAddSec(true)},"+ Abschnitt")
      )
    ),

    // Backup-Leiste
    backups.length>0&&ce("div",{style:{background:BG4,borderBottom:"1px solid "+BORDER,padding:"7px 18px",display:"flex",alignItems:"center",gap:7,flexWrap:"wrap",overflowX:"auto"}},
      ce("span",{style:{fontSize:11,color:MUTED,flexShrink:0}},"Backups:"),
      backups.map((b,i)=>{
        const total=b.data?b.data.reduce((a,s)=>a+(s.items&&s.items.length||0),0):0;
        return ce("button",{key:i,onClick:()=>b.data&&handleLoad(b.data),style:{
          background:BG3,border:"1px solid "+BORDER2,borderRadius:20,
          color:i===0?GREEN:MUTED2,fontSize:11,padding:"3px 11px",cursor:"pointer",
          fontFamily:"'Barlow',sans-serif",flexShrink:0
        }},fmtTs(b.ts)+" ("+total+")");
      })
    ),

    // Inhalt
    ce("div",{style:{padding:"14px 18px 60px",maxWidth:860,margin:"0 auto"}},
      filtered.map(sec=>ce(Section,{key:sec.id,sec,onUpdate:upSec,onDelete:delSec,
        onToPrio:sec.id==="s3"?toPrio1:null,
        onToS1:sec.id==="s2"?toS1fromS2:null
      })),
      filtered.length===0&&q&&ce("div",{style:{textAlign:"center",color:MUTED,padding:"40px 0",fontSize:14,fontStyle:"italic"}},"Keine Treffer")
    ),

    showLoad&&ce(LoadModal,{onLoad:handleLoad,onClose:()=>setShowLoad(false)}),
    showExport&&ce(ExportModal,{sections,onClose:()=>setShowExport(false)}),
    addSec&&ce(TextModal,{title:"Neuer Abschnitt",onOk:addNew,onCancel:()=>setAddSec(false)})
  );
}

const L={
  ib:{background:"none",border:"none",color:BLUEL,fontSize:12,padding:"3px 7px",borderRadius:4,lineHeight:1,cursor:"pointer"},
  cb:{background:"none",border:"none",color:MUTED,fontSize:12,padding:"0 4px",lineHeight:1,cursor:"pointer"},
  add:{display:"flex",alignItems:"center",gap:6,background:"none",border:"1px dashed "+BORDER2,borderRadius:5,color:MUTED,fontSize:13,padding:"8px 18px",margin:"6px 16px 10px",cursor:"pointer"},
};
