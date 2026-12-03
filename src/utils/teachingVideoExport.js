import { lectureLayout } from "./lectureVisualLayout.js";
import { zipFiles } from "./hoerenExamBundle.js";

const p="http://schemas.openxmlformats.org/presentationml/2006/main";
const a="http://schemas.openxmlformats.org/drawingml/2006/main";
const r="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const ns='xmlns:p="'+p+'" xmlns:a="'+a+'" xmlns:r="'+r+'"';
const decl='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
const rels=items=>decl+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+items.map(([id,type,target])=>'<Relationship Id="'+id+'" Type="'+r+'/'+type+'" Target="'+target+'"/>').join("")+'</Relationships>';
const group='<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
const paragraph=(text,size,color,bold=false)=>'<a:p><a:pPr marL="0"/><a:r><a:rPr lang="de-DE" sz="'+size+'" b="'+(bold?1:0)+'"><a:solidFill><a:srgbClr val="'+color+'"/></a:solidFill><a:latin typeface="Arial"/></a:rPr><a:t>'+esc(text)+'</a:t></a:r><a:endParaRPr lang="de-DE"/></a:p>';
function shape(id,name,x,y,w,h,paragraphs,placeholder="",fill=""){
 return '<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="'+name+'"/><p:cNvSpPr txBox="1"/><p:nvPr>'+placeholder+'</p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="'+x+'" y="'+y+'"/><a:ext cx="'+w+'" cy="'+h+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>'+(fill?'<a:solidFill><a:srgbClr val="'+fill+'"/></a:solidFill>':'<a:noFill/>')+'<a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="0" rIns="0" tIns="0" bIns="0"/><a:lstStyle/>'+(paragraphs.length?paragraphs.join(""):"<a:p/>")+'</p:txBody></p:sp>';
}
const tree=shapes=>'<p:spTree>'+group+shapes+'</p:spTree>';
const colorMap='<p:clrMap accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" bg1="lt1" bg2="lt2" folHlink="folHlink" hlink="hlink" tx1="dk1" tx2="dk2"/>';
const override='<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>';
const theme=decl+'<a:theme xmlns:a="'+a+'" name="Falowen"><a:themeElements><a:clrScheme name="Falowen">'+Object.entries({dk1:"101E30",lt1:"FFFFFF",dk2:"182D40",lt2:"E1EDF3",accent1:"5DE0B4",accent2:"FFD17A",accent3:"4DA3FF",accent4:"8C7ADB",accent5:"6D9C9C",accent6:"BD7D76",hlink:"0066CC",folHlink:"884488"}).map(([k,v])=>'<a:'+k+'><a:srgbClr val="'+v+'"/></a:'+k+'>').join("")+'</a:clrScheme><a:fontScheme name="Arial"><a:majorFont><a:latin typeface="Arial"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Arial"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Falowen"><a:fillStyleLst>'+('<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>').repeat(3)+'</a:fillStyleLst><a:lnStyleLst>'+('<a:ln w="12700"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>').repeat(3)+'</a:lnStyleLst><a:effectStyleLst>'+('<a:effectStyle><a:effectLst/></a:effectStyle>').repeat(3)+'</a:effectStyleLst><a:bgFillStyleLst>'+('<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>').repeat(3)+'</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>';
export function narrationText(scenes) {
 return scenes.map((s,i)=>"Szene "+(i+1)+" – "+s.title+"\n"+s.narration).join("\n\n");
}
export async function buildTeachingPptx(scenes, brand="FALOWEN") {
 if(!scenes.length || scenes.length>160) throw new Error("Invalid scene count");
 const entries=[], add=(path,xml)=>entries.push([path,xml]);
 const ct=[];
 const type=(path,suffix)=>ct.push('<Override PartName="/'+path+'" ContentType="application/vnd.openxmlformats-officedocument.presentationml.'+suffix+'+xml"/>');
 type("ppt/presentation.xml","presentation.main");type("ppt/slideMasters/slideMaster1.xml","slideMaster");type("ppt/slideLayouts/slideLayout1.xml","slideLayout");type("ppt/notesMasters/notesMaster1.xml","notesMaster");
 ct.push('<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>');
 add("_rels/.rels",rels([["rId1","officeDocument","ppt/presentation.xml"]]));
 add("ppt/theme/theme1.xml",theme);
 add("ppt/slideMasters/slideMaster1.xml",decl+'<p:sldMaster '+ns+'><p:cSld>'+tree("")+'</p:cSld>'+colorMap+'<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle/><p:bodyStyle/><p:otherStyle/></p:txStyles></p:sldMaster>');
 add("ppt/slideMasters/_rels/slideMaster1.xml.rels",rels([["rId1","slideLayout","../slideLayouts/slideLayout1.xml"],["rId2","theme","../theme/theme1.xml"]]));
 add("ppt/slideLayouts/slideLayout1.xml",decl+'<p:sldLayout '+ns+' type="blank" preserve="1"><p:cSld name="Blank">'+tree("")+'</p:cSld>'+override+'</p:sldLayout>');
 add("ppt/slideLayouts/_rels/slideLayout1.xml.rels",rels([["rId1","slideMaster","../slideMasters/slideMaster1.xml"]]));
 add("ppt/notesMasters/notesMaster1.xml",decl+'<p:notesMaster '+ns+'><p:cSld>'+tree(shape(2,"Notes",600000,4000000,5500000,4000000,[paragraph("",1600,"101E30")],'<p:ph type="body" idx="1"/>'))+'</p:cSld>'+colorMap+'<p:notesStyle/></p:notesMaster>');
 add("ppt/notesMasters/_rels/notesMaster1.xml.rels",rels([["rId1","theme","../theme/theme1.xml"]]));
 const presR=[["rId1","slideMaster","slideMasters/slideMaster1.xml"],["rId2","notesMaster","notesMasters/notesMaster1.xml"]];
 scenes.forEach((s,i)=>{
  const n=i+1;const file="ppt/slides/slide"+n+".xml",note="ppt/notesSlides/notesSlide"+n+".xml";
  type(file,"slide");type(note,"notesSlide");presR.push(["rId"+(n+2),"slide","slides/slide"+n+".xml"]);
  const layout=lectureLayout(s), rowH=Math.min(1300000,Math.floor(4100000/Math.max(1,layout.rows.length)));
  const shapes=shape(2,"Brand",550000,320000,11000000,350000,[paragraph(brand+" · "+layout.label,1700,layout.accent,true)])+
   shape(3,"Title",550000,850000,11000000,1050000,[paragraph(s.title,2900,"FFFFFF",true)])+
   layout.rows.map((row,j)=>{
    const y=2030000+j*rowH,id=10+j*3;
    return shape(id,"Card "+j,550000,y,11000000,rowH-65000,[],"",layout.fill)
      +shape(id+1,"Label "+j,720000,y+100000,10600000,220000,[paragraph(row.label,1300,layout.accent,true)])
      +shape(id+2,"Text "+j,720000,y+360000,10600000,rowH-390000,[paragraph(row.text,layout.rows.length===4?1700:2100,"E1EDF3")]);
   }).join("")+
   shape(100,"Footer",550000,6350000,11000000,350000,[paragraph("FALOWEN  ·  "+n+" / "+scenes.length,1400,layout.accent)]);
  add(file,decl+'<p:sld '+ns+'><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="101E30"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>'+tree(shapes)+'</p:cSld>'+override+'</p:sld>');
  add("ppt/slides/_rels/slide"+n+".xml.rels",rels([["rId1","slideLayout","../slideLayouts/slideLayout1.xml"],["rId2","notesSlide","../notesSlides/notesSlide"+n+".xml"]]));
  add(note,decl+'<p:notes '+ns+'><p:cSld>'+tree(shape(2,"Narration",600000,4000000,5500000,4000000,[paragraph(s.narration,1600,"101E30")],'<p:ph type="body" idx="1"/>'))+'</p:cSld>'+override+'</p:notes>');
  add("ppt/notesSlides/_rels/notesSlide"+n+".xml.rels",rels([["rId1","notesMaster","../notesMasters/notesMaster1.xml"],["rId2","slide","../slides/slide"+n+".xml"]]));
 });
 add("ppt/presentation.xml",decl+'<p:presentation '+ns+'><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:notesMasterIdLst><p:notesMasterId r:id="rId2"/></p:notesMasterIdLst><p:sldIdLst>'+scenes.map((_,i)=>'<p:sldId id="'+(256+i)+'" r:id="rId'+(i+3)+'"/>').join("")+'</p:sldIdLst><p:sldSz cx="12192000" cy="6858000" type="screen16x9"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>');
 add("ppt/_rels/presentation.xml.rels",rels(presR));
 add("[Content_Types].xml",decl+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+ct.join("")+'</Types>');
 const archive=await zipFiles(entries);
 return new Blob([archive],{type:"application/vnd.openxmlformats-officedocument.presentationml.presentation"});
}
