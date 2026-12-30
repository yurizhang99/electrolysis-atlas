'use strict';
const $=s=>document.querySelector(s), modal=$('#modal'), local=location.protocol==='file:';
const icons={
 globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 link:'<path d="m10 13 4-4m-5 1-3 3a4 4 0 0 0 6 6l3-3m0-2 3-3a4 4 0 0 0-6-6L9 8"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
 layers:'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
 current:'<path d="M14 2 4 14h7l-1 8 10-13h-7z"/>',
 ph:'<path d="M5 14a7 7 0 1 0 14 0C19 10 12 2 12 2S5 10 5 14ZM8 15q0 2 2 2"/>',
 hex:'<path d="M12 2 3 7v10l9 5 9-5V7zM7 8l5-3m6 4v6m-6 4-5-3"/>',
 salt:'<circle cx="6" cy="16" r="3"/><circle cx="17" cy="16" r="4"/><circle cx="11" cy="6" r="3"/><path d="m7 13 3-4m3 0 2 3m-6 4h4"/>',
 mesh:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18m6-18v18M3 9h18M3 15h18"/>',
 temp:'<path d="M9 13a5 5 0 1 0 6 0V5a3 3 0 1 0-6 0zM12 9v8m6-12h2m-2 4h2"/><circle cx="12" cy="17" r="1"/>',
 pair:'<path d="M4 8v13h5V8zm11 0v13h5V8zM4 4h5m6 0h5m-2.5-2v4"/>',
 plus:'<path d="M5 12h14M12 5v14"/>', close:'<path d="M5 5l14 14M5 19 19 5"/>',
 left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
 image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m3 17 5-4 4 3 4-5 5 5"/>',
 expand:'<path d="M15 3h6v6m-6 0 6-6M9 21H3v-6m6 0-6 6"/>',
 compare:'<path d="M4 7h16l-4-4m4 14H4l4 4"/>',
 target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
 chart:'<path d="M3 3v18h18M6 14l5-5 4 3 5-7"/>'
};
const ico=(key,s=17)=>key?'<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+icons[key]+'</svg>':'';
const btn=(act,label,icon='',cls='',aria='')=>'<button class="'+cls+'" data-act="'+act+'" '+(aria?'aria-label="'+aria+'" title="'+aria+'"':'')+'>'+ico(icon)+label+'</button>';
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const keys=['explore','mechanism','pilot','data'],fkeys=['area','current','ph','phenol','chloride','mesh','temp','pair'], defaults=[3,1,1,1,0,1,2,2];
const groups=[...new Set(DATA.S8.slice(2).map(r=>r[0]))].map(g=>DATA.S8.slice(2).filter(r=>r[0]===g)).concat([DATA.S7.slice(2)]);
const metricSets=[[9,4],[2],[8],[11,12],[10],[6],[5],[3],[7],[9],[4]];
const units=['','','V','mg L⁻¹','%','min⁻¹','%','mL','mL min⁻¹','%','kWh g⁻¹ TOC','%','%'];
const signs=['','','U','TOC₂ₕ','ηTOC','κTOC','MCE','Vₘ(H₂)','κH₂','FEHER','ECTOC','EEHER','EEtotal'];
const waterLabels=['mg L⁻¹','pH','Cl⁻','Br⁻','CO₃²⁻ + HCO₃⁻','SO₄²⁻','NO₃⁻','Na⁺','K⁺','Ba²⁺','Sr²⁺','Mg²⁺','Ca²⁺','TOC'];
const xunit=['','mA cm⁻²','','mg L⁻¹','mol L⁻¹','','°C',''], xfig=['S12','S13','S14','S15','S16','S17','S18','S4'];
const figNames={'2':['Electrode pairing','电极配对'],'4':['Oxidant speciation','氧化物种'],'5':['Transport and ohmic loss','传质与欧姆损失'],S3:['Laboratory cell','实验室电解槽'],S4:['Electrode kinetics','电极动力学'],S23:['Model geometry','模型几何'],S24:['Electric field','电场'],S26:['OCl⁻ flux','OCl⁻ 通量'],S31:['Mesh flux','网状阴极通量'],S32:['OCl⁻ distribution','OCl⁻ 分布'],S33:['Produced-water test system','采出水实验系统']};
const sets=['S8','S7','pilot','S9','S10'];
let page,f,i,m,lang,topic,db,stage,query='',sort=-1,dir=1,toastTimer;
const t=(en,cn)=>lang?cn:en, pick=arr=>arr[+lang], factor=()=>pick([['Area ratio','Current density','Initial pH','Phenol','Chloride','Mesh size','Temperature','Electrodes'],['面积比','电流密度','初始 pH','苯酚','氯离子','阴极网目','温度','电极配对']]);
const names=()=>pick([['','','Cell voltage','TOC after 2 h','TOC removal','TOC rate constant','Mineralization current efficiency','H₂ volume','H₂ evolution rate','H₂ Faradaic efficiency','Net electricity per TOC','H₂ energy efficiency','Total energy ratio'],['','','平均槽电压','2 h 后 TOC','TOC 去除率','TOC 速率常数','矿化电流效率','H₂ 体积','产氢速率','析氢法拉第效率','去除 TOC 净电耗','析氢能量效率','总能量比']]);
function val(j){let x=groups[f][j][1];return f===7?['Ir–Ru / SS','Ir–Ru / Ti','Ti₄O₇ / SS','Ti₄O₇ / Ti'][j]:x.includes('nearly')?'≈6':x.match(/[\d.]+/g)[f===2?1:0]}
function axis(){return pick([['Anode-to-cathode area ratio (Sₐ/c)','Current density','Initial pH','Initial phenol concentration','Initial Cl⁻ concentration','SS cathode mesh number','Temperature','Electrode pair'],['阳极与阴极面积比 (Sₐ/c)','电流密度','初始 pH','初始苯酚浓度','初始 Cl⁻ 浓度','不锈钢阴极网目数','温度','电极配对']])[f]+(xunit[f]?' ('+xunit[f]+')':'')}
function ref(){return f===7?'S7':'S8'}
function fid(id){return t('Fig. ','图 ')+id}
function figName(id){if(['S2','S7','S22'].includes(id))return {S2:'LSV',S7:'XRD',S22:'LC–MS'}[id];if(/^S(8|9|10|11)$/.test(id))return "SEM / EDS";return figNames[id]?pick(figNames[id]):factor()[xfig.indexOf(id)]}
function media(id){return 'figures/'+id+(['5','S33'].includes(id)?'.jpeg':'.png')}
function figBtn(id,cls='text'){return btn('fig:'+id,fid(id),'image',cls)}
function select(id,opts,index,title){return '<select id="'+id+'" aria-label="'+title+'">'+opts.map((o,n)=>'<option value="'+n+'" '+(n===index?'selected':'')+'>'+esc(o)+'</option>').join('')+'</select>'}
function tabs(list,n,action,imgs=[]){return '<div class="tabs '+(action==='factor'?'factors':'')+'">'+list.map((l,j)=>'<button data-act="'+action+':'+j+'" aria-pressed="'+(n===j)+'" class="'+(n===j?'on':'')+'">'+ico(imgs[j],18)+l+'</button>').join('')+'</div>'}
function parse(){
 const [k,q]=location.hash.slice(1).split('?'),p=new URLSearchParams(q);
 const num=(name,len,d=0)=>{let a=Number(p.get(name));return p.has(name)&&Number.isInteger(a)&&a>=0&&a<len?a:d};
 const legacy=k==='sem'||k==='characterization';electrode=num('electrode',2);mode=num('mode',2);cut=num('cut',101,50);theme=num('tone',3);page=Math.max(0,keys.indexOf(k));lang=p.get('lang')==='zh';f=legacy?7:Math.max(0,fkeys.indexOf(p.get('factor')));i=num('row',groups[f].length,defaults[f]);m=num('metric',metricSets.length);baseline=num('base',groups[f].length);
 db=Math.max(0,sets.indexOf(p.get('source')));topic=num('topic',3);stage=num('stage',2);price=p.has('price')&&+p.get('price')>=0&&+p.get('price')<=1?+p.get('price'):.5;query=p.get('q')||'';sort=num('sort',DATA[sets[db]][0].length,-1);dir=p.get('dir')==='desc'?-1:1;
}
function hash(h=page){
 let p=new URLSearchParams();if(lang)p.set('lang','zh');if(theme)p.set('tone',theme);
 if(h===0){p.set('factor',fkeys[f]);p.set('row',i);p.set('metric',m);p.set('base',baseline)}
 if(h===0&&f===7){p.set('electrode',electrode);p.set('mode',mode);p.set('cut',cut)}
 if(h===1)p.set('topic',topic);
 if(h===2){p.set('stage',stage);p.set('price',price)}
 if(h===3){p.set('source',sets[db]);if(query)p.set('q',query);if(sort!==-1){p.set('sort',sort);p.set('dir',dir===1?'asc':'desc')}}
 return '#'+keys[h]+'?'+p;
}
function sync(){
 try{history.replaceState(null,'',hash())}catch{}
 document.querySelectorAll('nav a').forEach((a,n)=>a.href=hash(n));$('#brand').href=hash(0)
}
function render(){stopSeries();
 document.documentElement.lang=t('en','zh');
 document.querySelector('nav').innerHTML=pick([['Explorer','Mechanism','Pilot study','Data & methods'],['实验探索','机理分析','中试验证','数据与方法']]).map((x,n)=>'<a href="'+hash(n)+'" '+(n===page?'aria-current="page"':'')+'>'+x+'</a>').join('');
 $('#utilities').innerHTML=btn('lang',t('中文','EN'),'globe')+btn('share','<span>'+t('Share view','分享视图')+'</span>','link','primary',t('Share view','分享视图'));
 $('#intro').innerHTML='<div class="eyebrow">'+t('Interactive supplement','交互式补充材料')+'</div><h1>'+t('Hydrogen recovery from<br>saline wastewater','从高盐废水中<br>回收氢气')+'</h1><p>'+t('Asymmetric electrodes couple hydrogen evolution with organic mineralization in chloride-rich wastewater.','通过非对称电极设计，在高氯废水电解过程中同时实现阴极析氢和有机物矿化。')+'</p>';
 if(!$('#palette'))$('#cover').insertAdjacentHTML('beforeend','<div id="palette"></div>');
 $('#palette').innerHTML=['#912d40','#264f86','#395b43'].map((c,j)=>'<button class="swatch" data-act="tone:'+j+'" style="--sw:'+c+'" aria-label="'+pick([['Burgundy','Ink blue','Olive'],['酒红','墨蓝','橄榄绿']])[j]+'"></button>').join('');
 recolor(theme);
 $('#spots').innerHTML=[t('Anode','阳极'),t('Membrane','隔膜'),t('Cathode','阴极')].map((v,j)=>btn('spot:'+j,'','plus','',v).replace('<button','<button style="left:'+([41,50,66][j])+'%;top:'+([40,69,46][j])+'%"')).join('');
 $('#foot').innerHTML='<p>'+t('Source manuscript','稿件来源')+' · '+esc('Asymmetric Electrode Strategy Enables Efficient Hydrogen Evolution and Organic Mineralization in Chloride-Rich Wastewater Electrolysis: Mechanistic Insights and Pilot-Scale Validation')+'</p>'+t('Draft data · The cover is an AI-generated illustration. Figures labelled by number are from the supplied manuscript and supplement.','稿件数据待核对 · 封面为 AI 生成示意图。带编号的图均来自所提供的正文和补充材料。');
 [explore,mechanism,pilot,library][page]();sync()
}
const colors=['#922e42','#375e88'];
let theme=0;
function recolor(n){
 theme=n;
 const [accent,other,paper,dark]=[['#912d40','#385f88','#f6f3ed','#332e2f'],['#264f86','#b64a28','#f2f3f6','#222d40'],['#395b43','#8d4b79','#f3f3e9','#2e342a']][n];
 colors[0]=accent;colors[1]=other;
 for(const [key,v] of Object.entries({teal:accent,other,paper,dark}))document.documentElement.style.setProperty('--'+key,v);
 document.body.dataset.theme=n;
 document.querySelectorAll('.swatch').forEach((b,j)=>b.setAttribute('aria-pressed',n===j))
}

function marker(n,x,y,r=5){return n===0?'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+colors[n]+'" stroke="white" stroke-width="1.4"/>':'<path d="M'+x+' '+(y-r-1)+'l'+(r+1)+' '+(r+1)+' -'+(r+1)+' '+(r+1)+' -'+(r+1)+' -'+(r+1)+'z" fill="'+colors[n]+'" stroke="white" stroke-width="1.2"/>'}
function keyMark(n,line=false){return '<svg width="'+(line?29:14)+'" height="16" aria-hidden="true">'+(line?'<path d="M0 8h29" stroke="'+colors[n]+'" stroke-width="2.2"/>':'')+marker(n,line?14.5:7,8,5)+'</svg>'}
function explore(){stopSeries();if(baseline>=groups[f].length)baseline=0;
 const opts=metricSets.map(s=>s.length===2?(s[0]===9?t('H₂ & TOC (%)','析氢与矿化 (%)'):t('Energy metrics (%)','能量指标 (%)')):names()[s[0]]+' ('+units[s[0]]+')');
 $('#main').innerHTML='<div class="bar"><h2>'+t('Operating window','运行窗口')+'</h2><div class="actions">'+(f===7?btn('surface',t('Surface comparison ↓','表面形貌对比 ↓'),'','text'):'')+btn('fig:'+xfig[f],t('View Fig. ','查看图 ')+xfig[f],'image','text')+btn('export',t('Export','导出'),'download','outline')+'</div></div>'+
 tabs(factor(),f,'factor',['layers','current','ph','hex','salt','mesh','temp','pair'])+
 '<div id="lab"></div><div class="split"><div class="panel plot"><div class="bar"><div class="legend">'+metricSets[m].map((v,n)=>'<div class="series">'+keyMark(n,true)+names()[v]+'</div>').join('')+'</div>'+select('metric',opts,m,t('Choose response','选择响应指标'))+'</div><div id="plot"></div><div class="note"><div class="flex">'+ico('info',15)+t('Table '+ref()+' · Mean of 3 independent runs per row. Select a point to inspect its values.','表 '+ref()+' · 每行是 3 次独立实验的均值。选择数据点查看详情。')+'</div></div></div><aside id="readout" class="panel soft" aria-live="polite"></aside></div><div id="context"></div>';
 draw();readout();context();lab();
 if(f===7){$('#main').insertAdjacentHTML('beforeend','<section id="surface"></section>');sem()}
}
function scale(){
 const vals=groups[f].flatMap(r=>metricSets[m].map(c=>+r[c])),lo=Math.min(...vals),hi=Math.max(...vals);
 if(m===0)return [60,70,80,90,100];
 let step=(hi-lo)/4||hi/5||1,base=10**Math.floor(Math.log10(step));step=base*[1,2,2.5,5,10].find(x=>x>=step/base);
 let a=Math.floor(lo/step),b=Math.ceil(hi/step);if(b-a<3)a=Math.max(0,a-1);
 return Array.from({length:b-a+1},(_,j)=>Number(((a+j)*step).toPrecision(8)))
}
function draw(exporting=false){
 let el=$('#plot');if(!el)return;
 const w=exporting?850:Math.max(240,el.clientWidth), small=w<520, h=small?275:304;
 const rows=groups[f],cols=metricSets[m],cats=f>=5&&f!==6,ticks=scale(),u=units[cols[0]],last=ticks.at(-1),first=ticks[0];
 const left=small?42:62,right=w-(small?19:25),top=24,bottom=h-(small?73:60);
 const y=v=>top+(last-v)*(bottom-top)/(last-first),xx=rows.map((r,j)=>cats?j:parseFloat(val(j).replace('≈','')));
 const x=j=>left+(right-left)*(cats?(j+.5)/rows.length:(xx[j]-xx[0])/(xx.at(-1)-xx[0]));
 const tx=(a,b,str,extra='')=>'<text x="'+a+'" y="'+b+'" '+extra+'>'+esc(str)+'</text>';
 const path=(d,color,sz=1,more='')=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+sz+'" fill="none" '+more+'/>';
 let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 '+(exporting?-68:0)+' '+w+' '+(exporting?h+118:h)+'" font-family="Arial, PingFang SC, sans-serif" font-size="'+(small?11:13)+'" fill="#435961" text-anchor="middle" role="group" aria-label="'+axis()+'">';
 if(exporting)s+='<rect x="0" y="-68" width="'+w+'" height="'+(h+118)+'" fill="#fff"/>'+tx(22,-41,axis(),'text-anchor="start" font-size="19" font-weight="bold"')+cols.map((c,n)=>marker(n,27+n*300,-13)+tx(41+n*300,-8,names()[c]+' ('+u+')','text-anchor="start"')).join('');
 for(let tick of ticks)s+=path('M'+left+' '+y(tick)+'H'+right,'#dce5e7',1,'stroke-dasharray="4 4"')+tx(left-11,y(tick)+4,tick,'text-anchor="end"');
 s+=path('M'+left+' '+(top-7)+'V'+bottom+'H'+right,'#8ba0a5');
 if(!small)s+=tx(13,(bottom+top)/2,u,'transform="rotate(-90 15 '+(bottom+top)/2+')" font-weight="500"');
 s+=path('M'+x(i)+' '+(top-10)+'V'+bottom,'#789397',1.3,'stroke-dasharray="4 4"');
 cols.forEach((c,n)=>{
 if(!cats)s+=path(rows.map((r,j)=>(j?'L':'M')+x(j)+' '+y(+r[c])).join(' '),colors[n],2.6,'stroke-linejoin="round"');
 rows.forEach((r,j)=>{const z=y(+r[c]); if(j===i)s+='<circle cx="'+x(j)+'" cy="'+z+'" r="13" fill="'+colors[n]+'" opacity=".15"/>';s+=marker(n,x(j),z,j===i?7:5.7)})
 });
 rows.forEach((r,j)=>{
 const l=j?(x(j-1)+x(j))/2:left-11,rr=j===rows.length-1?right+12:(x(j)+x(j+1))/2,label=val(j);
 let text=f===7&&w<630?label.split(' / '):[label];
 s+=text.map((v,k)=>tx(x(j),bottom+23+k*14+(w<315&&f===0&&j===1?15:0),v,j===i?'fill="#292929" font-weight="bold"':'')).join('');
 if(!exporting)s+='<g data-point="'+j+'" tabindex="0" role="button" aria-pressed="'+(i===j)+'" aria-label="'+esc(label+' · '+cols.map(c=>names()[c]+' '+r[c]+' '+u).join(', '))+'"><rect x="'+l+'" y="4" width="'+(rr-l)+'" height="'+(bottom+22)+'" fill="transparent"/></g>'
 });
 s+=tx((left+right)/2,h-9,axis(),'fill="#213e48" font-size="'+(small?12:14)+'"');
 if(exporting)s+=tx(20,h+20,t('Table ','表 ')+ref()+' · '+t('Mean of three independent runs per row · No dispersion reported.','每行 3 次独立实验的均值，未报告离散程度。'),'text-anchor="start"')+tx(20,h+39,t('Draft values · See source notes for discrepancies.','稿件数据 · 差异见来源说明。'),'text-anchor="start"');
 s+='</svg>';if(exporting)return s;el.innerHTML=s
}
function readout(j=i){
 let row=groups[f][j],cols=metricSets[m],shown=[...new Set([...cols,9,4,2,8,10])].slice(0,5);
 const a=(n,icon,title)=>btn('row:'+n,'',icon,'outline',title).replace('<button','<button '+(n<0||n>=groups[f].length?'disabled':''));
 $('#readout').innerHTML='<div class="bar"><div class="eyebrow">'+ico('target')+(j===i?t('Selected condition','选中工况'):t('Point preview','数据点预览'))+'</div><div class="arrows">'+a(i-1,'left',t('Previous','上一个'))+a(i+1,'right',t('Next','下一个'))+'</div></div><div class="selection">'+(f===7?'':(f===0?'S<sub>a/c</sub>':factor()[f])+' = ')+'<b>'+val(j)+' '+xunit[f]+'</b></div>'+shown.map(c=>'<div class="readrow"><span class="series">'+(cols.includes(c)?keyMark(cols.indexOf(c)):'')+(c===10?'<span>EC<sub>TOC</sub></span>':names()[c])+'</span><strong style="color:'+(colors[cols.indexOf(c)]||'inherit')+'">'+row[c]+(units[c]==='%'?'%':' <small>'+units[c]+'</small>')+'</strong></div>').join('')+btn('compare',t('Compare conditions','对比工况'),'compare','outline wide')
}
function context(){
 const fixed=['0.25 mol L⁻¹ NaCl','100 mg L⁻¹ '+t('phenol','苯酚'),'50 mA cm⁻²','pH 6','20 °C','Sₐ/c = 2','120 min'];
 const conditions=[[0,1,2,3,4,6],[0,1,5,3,4,6],[0,1,5,2,4,6],[0,3,5,2,4,6],[1,3,5,2,4,6],[0,1,5,2,3,4,6],[],[0,1,3,2,6]];
 const warn=pick([['At Sₐ/c = 2, Table S8 reports 78.79% TOC removal, the main text 79.22% and the supplementary discussion 79.1%.','', '', 'The phenol series is non-monotonic in Table S8. Check the TOC and rate columns against the underlying runs.','The TOC recovery described at 1.0 mol L⁻¹ in the supplementary text is absent from Table S8.','', 'Table S8 gives 94.58% TOC removal at 80 °C. The abstract gives 94.59%. The fixed conditions in the Fig. S18 caption also differ from the Results.',''],['面积比为 2 时，表 S8 的 TOC 去除率为 78.79%，正文为 79.22%，补充讨论为 79.1%。','','','表 S8 中苯酚组的去除率不呈单调趋势。需对照逐次数据核实 TOC 和速率列。','补充文字描述的 1.0 mol L⁻¹ 时 TOC 去除率回升未见于表 S8。','','80 °C 时，表 S8 的 TOC 去除率为 94.58%，摘要为 94.59%。图 S18 图注的固定条件也与正文不一致。','']])[f];
 $('#context').innerHTML='<div class="explain"><section><div class="eyebrow">'+t('Experimental conditions','实验条件')+'</div><p>'+ (f===6?t('Results and supplementary discussion report 2.0 mol L⁻¹ chloride and 800 mg L⁻¹ phenol.','正文和补充讨论报告的氯离子浓度为 2.0 mol L⁻¹，苯酚为 800 mg L⁻¹。'):(f===7?'Ir–Ru = Ti/IrO₂–RuO₂, Ti₄O₇ = Ti/Ti₄O₇. ':'')+conditions[f].map(v=>fixed[v]).join(' · '))+'</p>'+figBtn('S3')+' &nbsp; '+figBtn(xfig[f])+'</section><section><div class="eyebrow">'+t('Reading the plot','读图说明')+'</div><p>'+t('Points show table means. No row-level SD or CI was supplied. '+(f===5||f===7?'Categories are shown separately.':'Lines guide the eye between tested levels only.'),'数据点为原表均值，未提供各行的标准差或置信区间。'+(f===5||f===7?'分类变量分开显示。':'连线仅用于引导视线，不能预测未测工况。'))+'</p>'+btn('source:'+ref(),t('Open Table ','查看表 ')+ref(),'mesh','text')+'</section></div>'+(warn?'<div class="alert">'+t('Source check · ','来源核对 · ')+warn+'</div>':'')+
 '<details><summary>'+t('All 11 measurements for this series','本组全部 11 项指标')+'</summary>'+table(labData(groups[f]),true)+'</details>';
}
function labData(rows){return [[t('Factor','因素'),t('Level','水平'),...signs.slice(2).map((v,n)=>v+' ('+units[n+2]+')')],...rows]}
function table(rows,highlight=false){
 return '<div class="scroll" tabindex="0"><table><thead><tr>'+rows[0].map(c=>'<th scope="col">'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map((r,n)=>'<tr class="'+(highlight&&n===i?'active':'')+'">'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
function show(title,body){stopSeries();
 modal.innerHTML='<div class="bar modalhead"><h3 id="dlgtitle">'+title+'</h3>'+btn('close','','close','square',t('Close','关闭'))+'</div><div class="modalbody">'+body+'</div>';
 modal.setAttribute('aria-labelledby','dlgtitle');if(!modal.open)modal.showModal();modal.scrollTop=0
}
function figure(id){
 show(fid(id)+' · '+figName(id),'<div class="bar"><div class="small">'+t('Original figure · ','原始图件 · ')+(id[0]==='S'?t('Supplementary information','补充材料'):t('Main text','正文'))+'</div>'+btn('lens',t('3× lens','3 倍放大镜'),'target','outline')+btn('zoom',t('Toggle zoom','切换缩放'),'expand','outline')+'</div><div class="zoom" tabindex="0"><img src="'+media(id)+'" alt="'+figName(id)+'"></div><p class="small">'+t('Labels and scales are reproduced as supplied. Numerical plots in the explorer use table means, without digitizing the figures.','原图保留原始标注和刻度。交互图使用表格均值，未从图像反推数据。')+'</p>')
}
function part(n){
 const labels=pick([['Ti/Ti₄O₇ anode','Nafion 117 membrane','Stainless-steel cathode'],['Ti/Ti₄O₇ 阳极','Nafion 117 隔膜','不锈钢阴极']]);
 const copy=pick([['Organic oxidation proceeds at the anode and through oxidants generated in the chloride-rich electrolyte.','The membrane separates the chambers. Both streams share an external circulation loop, which provides a route for oxidants to reach the cathode in the model.','Hydrogen evolves on the steel surface. The study examines how reducing the cathode area and using a mesh affect resistance and oxidant access.'],['有机物在阳极表面氧化，也可被高氯电解液中生成的氧化物种间接氧化。','隔膜分隔两室。模型中，两侧电解液共用的外部循环回路为氧化物种到达阴极提供了通路。','氢气在钢表面析出。研究考察缩小阴极面积和采用网状结构如何影响电阻与氧化物种向阴极的输运。']]);
 show(labels[n],'<p>'+copy[n]+'</p><p class="copy">'+t('The cover is an AI-generated schematic. See the apparatus below for the experimental geometry.','封面是 AI 生成的示意图。下图为原稿中的实验装置。')+'</p>'+mini('S3'))
}
function mini(id){return '<button class="fig" data-act="fig:'+id+'" aria-label="'+fid(id)+' · '+figName(id)+'"><img src="'+media(id)+'" alt="'+figName(id)+'">'+ico('expand')+'</button>'}
function mechanism(){
 const topics=pick([['Chloride chemistry','Electrode area','Cathode mesh'],['氯化学','电极面积','阴极网目']]),ids=[['4','S3'],['5','S23','S24','S26'],['S32','S31','5']][topic];
 const title=pick([['Competition for cathodic charge','Area ratio and ohmic loss','Resistance across cathode designs'],['阴极电荷竞争','面积比与欧姆损失','不同阴极结构的电阻']])[topic];
 const copy=pick([[
 'At 1.0 mol L⁻¹ NaCl, ion chromatography showed more OCl⁻ and ClO₃⁻ accumulation than at 0.25 mol L⁻¹. The EPR signal shifted from a DMPO–OH quartet towards DMPOX. DMPOX alone does not identify a specific radical.',
 'With a fixed anode and a smaller plate cathode, simulated OCl⁻ uptake fell while local electric-field intensity rose. These values describe the two endpoints of the area-ratio sweep.',
 'At a fixed area ratio, the model gives similar resistance for 10 and 20 mesh. The finer mesh also allows more OCl⁻ uptake in the model, which may compete with hydrogen evolution.'],
 ['与 0.25 mol L⁻¹ NaCl 相比，1.0 mol L⁻¹ 下离子色谱显示 OCl⁻ 和 ClO₃⁻ 积累增加。EPR 信号由 DMPO–OH 四重峰转向 DMPOX。仅凭 DMPOX 无法确定具体的自由基种类。',
 '固定阳极并缩小板状阴极时，模拟显示阴极 OCl⁻ 摄取减少，局部电场增强。下表列出面积比扫描的两个端点。',
 '固定面积比时，模型中 10 目和 20 目阴极的电阻接近。模型也显示较细网格会增加 OCl⁻ 摄取，可能加剧与析氢的竞争。']])[topic];
 const tables=[
 [['Cl⁻ (mol L⁻¹)','FEHER (%)','U (V)'],...([0,3].map(j=>[groups[4][j][1].split(' ')[0],groups[4][j][9],groups[4][j][2]]))],
 [['Sₐ/c','Eₘₐₓ (V m⁻¹)','ΔU (V)','R (Ω)'],['0.75','63.5','0.219','0.243'],['3.0','148','0.364','0.404']],
 [[t('Cathode','阴极'),t('Total ohmic resistance (Ω)','总欧姆电阻 (Ω)')],[t('Plate','平板'),'0.274'],['10 '+t('mesh','目'),'0.261'],['20 '+t('mesh','目'),'0.259']]
 ];
 $('#main').innerHTML='<h2>'+t('Mechanistic evidence','机理证据')+'</h2>'+tabs(topics,topic,'topic')+'<div class="pair"><section class="stack panel soft"><div class="eyebrow">'+(topic?t('COMSOL 6.1 · Fig. 5 and Results','COMSOL 6.1 · 图 5 与正文结果'):t('Measurements · Fig. 4 and Table S8','实验测量 · 图 4 与表 S8'))+'</div><h3>'+title+'</h3><p>'+copy+'</p>'+table(tables[topic])+'<p class="small">'+t('Cathodic OCl⁻ reduction is a mechanistic interpretation. There was no direct in situ spectroscopic measurement of that reaction.','阴极 OCl⁻ 还原属于机理解释，研究未对该反应进行直接原位光谱测定。')+'</p>'+btn('jump:'+[4,0,5][topic],t('Inspect experimental means','查看实测均值'),'chart','outline')+'</section><section class="panel stack">'+mini(ids[0])+'<div class="actions">'+ids.map(id=>figBtn(id,'outline')).join('')+'</div></section></div><div class="note">'+t('Model assumptions · OCl⁻ represents reactive chlorine species. The model assumes delivery through external recirculation and convection–diffusion near the cathode. It neglects electromigration at high ionic strength and direct OCl⁻ crossover through the membrane. Simulated selectivity is inferred from integrated OCl⁻ consumption.','模型假设 · 以 OCl⁻ 代表活性氯物种。模型考虑外循环及近阴极对流扩散输运，忽略高离子强度下的电迁移和 OCl⁻ 直接跨膜。模拟选择性由 OCl⁻ 消耗量积分推算。')+'</div>'
}
function pilot(){
 const row=DATA.pilot[stage+1],s=DATA.S10[11+stage];
 const cmp=[[t('Per kg TOC removed','每去除 1 kg TOC'),t('Results','正文'),'S10'],[t('Net electricity (kWh)','净电耗 (kWh)'),row[4],s[4]],[t('Grid cost (RMB)','电网成本 (元)'),row[5],s[5]],[t('Grid emissions (kg CO₂)','电网碳排放 (kg CO₂)'),row[6],s[6]]];
 $('#main').innerHTML='<div class="bar"><h2>'+t('Pilot-scale validation','中试验证')+'</h2>'+btn('source:pilot',t('Stage data','阶段数据'),'mesh','outline')+'</div><p class="copy">'+t('Conditioned Qinghai oilfield produced water · 8 L, 2 kW · 80 °C · Sₐ/c = 2 · 10-mesh stainless steel','经预处理的青海油田采出水 · 8 L，2 kW · 80 °C · 面积比 2 · 10 目不锈钢阴极')+'</p><div class="timeline"><span>0–80 h</span><span>80–100 h</span></div><p class="small">'+t('The same electrodes were used for 20 consecutive batches with fresh feed at each cycle. The strip shows cumulative operating time. Only stage means are plotted.','同一组电极分 20 批次运行，每个周期更换进水。色条按累计运行时间绘制，只展示阶段均值。')+'</p>'+
 tabs(['10 mA cm⁻² · 10 × 8 h','50 mA cm⁻² · 10 × 2 h'],stage,'stage')+
 '<div class="pair"><section class="panel stack"><div class="eyebrow">'+t('Stage means · Main text, Fig. 6a–c','阶段均值 · 正文图 6a–c 对应段落')+'</div><h3>'+row[0]+' mA cm⁻²</h3>'+[9,4,12].map((c,j)=>'<div><div class="readrow">'+names()[c]+'<strong>'+row[j+1]+'%</strong></div><div class="track"><div style="width:'+row[j+1]+'%"></div></div></div>').join('')+'<p class="small">'+t('Bars span 0–100%. Total energy ratio includes chemical energy equivalents. Stage means do not resolve changes within cycles.','横条范围为 0–100%。总能量比包含化学能当量。阶段均值无法反映周期内的变化。')+'</p></section><section class="panel soft stack"><div class="eyebrow">'+t('Electrolysis only · Main text vs Table S10','仅计电解环节 · 正文与表 S10 对照')+'</div><h3>'+t('Electricity, cost and carbon','电耗、成本与碳排放')+'</h3>'+table(cmp)+'<div class="alert">'+t('The draft sources disagree. Check hydrogen credits and calculation boundaries before citing these values.','稿件两处数值不一致。引用前请核实氢气抵扣和核算边界。')+'</div><p class="small">'+t('With surplus renewable power, the main text reports a net cost of ','富余可再生电力情景下，正文报告的净成本为 ')+row[7]+' RMB kg⁻¹ TOC. '+t('This scenario includes H₂ revenue and excludes costs outside electrolysis.','该情景包含氢气收益，不含电解环节以外的成本。')+'</p>'+btn('source:S10',t('Compare literature routes · S10','查看文献路线 · 表 S10'),'mesh','text')+'</section></div><div class="bar"><h3>'+t('Water composition before and after conditioning','预处理前后的水质变化')+'</h3>'+figBtn('S33','outline')+'</div><p class="copy">'+t('Table S9 · Concentrations in mg L⁻¹ except pH. The two reported samples are shown as supplied.','表 S9 · 除 pH 外，其余浓度单位均为 mg L⁻¹。两组样品数据按原表展示。')+'</p>'+table(DATA.S9[0].map((c,n)=>[waterLabels[n],DATA.S9[1][n],DATA.S9[2][n]]))
 sensitivity()
}
function sourceData(){
 const key=sets[db],data=DATA[key];if(db<2)return labData(data.slice(2));if(db===3)return [waterLabels,...data.slice(1)];
 return data
}
function library(){
 const labels=pick([['S8 · Conditions','S7 · Electrodes','Pilot stages','S9 · Water','S10 · Benchmark'],['S8 · 运行条件','S7 · 电极配对','中试阶段','S9 · 水质','S10 · 文献对照']]);
 const desc=pick([['Seven separate sweeps. Some rows share a reference condition. Each row is a reported mean of three runs.','Four anode and cathode pairs. Each row is a reported mean of three runs.','Stage means and scenarios transcribed from the pilot-scale Results. The grid estimates differ from Table S10.','Composition of raw and processed water. pH is dimensionless. The original table caption appears to duplicate S8.','The supplied table reports normalized values from different feeds and processes. They are not matched controls. The last two source rows differ from the main text.'],['七组单因素实验存在共享参照条件。每行是 3 次实验的报告均值。','四组电极配对。每行是 3 次实验的报告均值。','中试阶段均值与情景数据取自正文结果。电网情景估值与表 S10 不一致。','原水与预处理水组成，pH 无量纲。原稿表题疑似与 S8 重复。','原表汇集不同进水和工艺下的归一化数据，不能视作严格配对的对照。原表末两行与正文不一致。']])[db];
 $('#main').innerHTML='<h2>'+t('Data & methods','数据与方法')+'</h2>'+tabs(labels,db,'db')+'<p class="copy">'+desc+'</p><div class="bar"><div class="actions"><input type="search" id="query" value="'+esc(query)+'" placeholder="'+t('Filter rows…','筛选行…')+'" aria-label="'+t('Filter rows','筛选行')+'"><span class="small" id="count"></span></div>'+btn('csv',t('Download CSV','下载 CSV'),'download','outline')+'</div><div id="database"></div><p class="small" style="margin:10px 0 24px">'+t('Select a column heading to sort. CSV follows the visible rows. The source labels retain their original language.','单击列标题排序。导出内容与筛选结果一致。原表标签保留原文。')+'</p>'+methods();
 refreshTable()
}
function filtered(){
 const data=sourceData(),rows=data.slice(1).filter(r=>r.join(' ').toLowerCase().includes(query.toLowerCase().trim()));
 if(sort>=0)rows.sort((a,b)=>{const x=parseFloat(a[sort]),y=parseFloat(b[sort]);return dir*(Number.isFinite(x)&&Number.isFinite(y)?x-y:a[sort].localeCompare(b[sort],undefined,{numeric:true}))});
 return [data[0],...rows]
}
function refreshTable(){
 const [head,...rows]=filtered();$('#count').textContent=rows.length+' / '+(sourceData().length-1);
 const scroll=$('#database .scroll')?.scrollLeft||0;
 $('#database').innerHTML='<div class="scroll" tabindex="0"><table><thead><tr>'+head.map((h,j)=>'<th scope="col" aria-sort="'+(j!==sort?'none':dir===1?'ascending':'descending')+'">'+btn('sort:'+j,esc(h)+(j===sort?(dir===1?' ↑':' ↓'):' ↕'))+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((c,j)=>'<td>'+(db<2&&j===1?btn('lookup:'+groups.findIndex(g=>g.includes(r))+':'+groups.flat().indexOf(r),esc(c),'','text'):esc(c))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+(!rows.length?'<p class="copy">'+t('No matching rows.','无匹配行。')+'</p>'+btn('clear',t('Clear search','清空搜索'),'close','outline'):'');
 $('#database .scroll').scrollLeft=scroll;$('[data-act="csv"]').disabled=!rows.length
}
function methods(){
 const items=pick([[
 ['Study design and uncertainty','The divided 100 mL laboratory cell used Nafion 117 and a 10 mm electrode gap. Unless specified otherwise, Table S8 uses Ti/Ti₄O₇ and stainless steel. The 27 rows in S8 include shared settings. The manuscript describes 69 run-level records for 23 unique conditions. Those individual records are not in these tables. We do not reconstruct replicates, infer significance or refit the PCA and ridge models.'],
 ['Metrics and units','TOC removal is 100 × (T₀ − Tₜ)/T₀. FEHER is the fraction of charge recovered as H₂. MCE is mineralization current efficiency. EEHER uses the higher heating value of H₂. EEtotal includes H₂ and organic energy equivalents and is an accounting ratio. ECTOC is net electricity after H₂ credit, per gram of TOC removed for the lab tables and per kilogram for the pilot study.'],
 ['Source reconciliation','The explorer uses Tables S7 and S8 verbatim for numbers. At area ratio 2, TOC removal is 78.79% in S8, 79.22% in Results and 79.1% in the supplement discussion. At 80 °C, S8 gives 94.58% and the abstract 94.59%. The pilot page keeps the main text and S10 separate. The statistical descriptions also differ (PC1, 73.29% vs 72.67% and R², 0.9942 vs 0.989). Confirm against primary records before publication.'],
 ['Figure provenance','Numbered figures are taken directly from the two draft documents. TIFF files have been converted to PNG for browser display. The cover is illustrative and does not depict equipment dimensions, measured gas flux or simulated fields.']
 ],[
 ['实验设计与不确定性','实验室采用 100 mL 分隔式电解槽、Nafion 117 膜和 10 mm 极间距。除特别注明外，表 S8 使用 Ti/Ti₄O₇ 和不锈钢电极。S8 的 27 行中有共用工况。正文报告 23 个独立工况共 69 次运行，表中没有逐次数据。本页未重构重复实验、推断显著性或重拟合 PCA 和岭回归。'],
 ['指标和单位','TOC 去除率为 100 × (T₀ − Tₜ)/T₀。FEHER 为用于产氢的电荷比例，MCE 是矿化电流效率。EEHER 采用氢气高位热值。EEtotal 计入氢气和有机物能量当量，只用于能量核算。ECTOC 指氢气抵扣后去除单位 TOC 的净电耗。实验室表按克计，中试按千克计。'],
 ['数据差异','交互图保留表 S7 和 S8 原值。面积比 2 时，表 S8、正文和补充讨论中的 TOC 去除率依次为 78.79%、79.22%、79.1%。80 °C 时，S8 为 94.58%，摘要为 94.59%。中试页面并列展示正文和表 S10。正文与补充材料对统计模型的描述也有差异，PC1 分别为 73.29% 和 72.67%，R² 分别为 0.9942 和 0.989。发表前需回查原始记录。'],
 ['图件来源','编号图件均取自两份稿件。TIFF 转为 PNG 以便浏览器显示。封面插图仅供示意，不能用于读取装置尺寸、产气通量或模拟场。']
 ]]);
 return '<h3>'+t('Methods and provenance','研究方法与来源')+'</h3>'+items.map(([title,copy],j)=>'<details '+(j===0?'open':'')+'><summary>'+title+'</summary><p class="copy">'+copy+'</p>'+(j===1?table([[t('Symbol','符号'),t('Measure','指标'),t('Unit','单位')],...names().slice(2).map((v,n)=>[signs[n+2],v,units[n+2]])]):'')+'</details>').join('')+'<div class="actions">'+['2','4','5','S3','S4',...xfig.slice(0,7),'S23','S24','S26','S31','S32','S33'].map(id=>figBtn(id,'outline')).join('')+'</div>'
}
function compare(){
 const other=i===0?1:0;
 show(t('Compare conditions','对比工况'),'<p class="small">'+axis()+' · '+t('Table ','表 ')+ref()+'</p><div class="actions" style="margin-top:12px">A '+select('A',groups[f].map((r,j)=>val(j)),other,'A')+' B '+select('B',groups[f].map((r,j)=>val(j)),i,'B')+'</div><div id="diff"></div><p class="copy">'+t('Differences are B minus A, computed from rounded table means. Percentage changes are shown in percentage points (pp). No statistical tests were performed.','差值为 B 减 A，按表中给出的均值计算。百分数之差以百分点 (pp) 表示。未进行统计检验。')+'</p>');diff()
}
function diff(){
 const [a,b]=['#A','#B'].map(id=>groups[f][+$(id).value]);
 const rows=names().slice(2).map((v,n)=>{let c=n+2,k=Math.max(...[a,b].map(r=>(r[c].split('.')[1]||'').length)),d=+(b[c]-a[c]).toFixed(k);return [v+' ('+units[c]+')',a[c],b[c],(d>0?'+':'')+d.toFixed(k)+(units[c]==='%'?' pp':'')]});
 $('#diff').innerHTML=table([[t('Metric','指标'),'A','B','B − A'],...rows])
}
function download(body,type,file){
 const url=URL.createObjectURL(new Blob([body],{type})),a=document.createElement('a');a.href=url;a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
function csv(rows,file){download('\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv;charset=utf-8',file+'.csv')}
function toast(msg){clearTimeout(toastTimer);$('#toast').textContent=msg;toastTimer=setTimeout(()=>$('#toast').textContent='',2600)}
function share(){
 const url=local?hash():location.href;
 show(t('Share this view','分享当前视图'),'<div class="stack"><p>'+(local?t('This is an offline copy. Share the standalone HTML file together with the view code below. The reader can paste the code here. A hosted copy provides a direct URL.','当前为离线版。请将独立 HTML 文件和下方视图代码一起分享。读者可在此粘贴代码恢复视图。网站上线后这里会提供完整网址。'):t('This link restores the current tab, language and selections.','此链接可恢复当前页面、语言和选项。'))+'</p><input id="shareUrl" class="wide" aria-label="'+t('View link or code','链接或视图代码')+'" value="'+esc(url)+'"><div class="actions">'+btn('copy',local?t('Copy code','复制代码'):t('Copy link','复制链接'),'link','primary')+btn('restore',t('Open view','打开视图'),'right','outline')+'</div><p id="copied" role="status"></p></div>')
}
function choose(j,focus=false){
 if(j<0||j>=groups[f].length)return;i=j;draw();readout();sync();updateLab();
 document.querySelectorAll('#context tbody tr').forEach((tr,n)=>tr.classList.toggle('active',i===n));
 if(focus)$('[data-point="'+i+'"]').focus({preventScroll:true})
}
function go(p){page=p;history.pushState(null,'',hash());render();$('#main').scrollIntoView()}
function jump(factor,row){baseline=0;f=factor;i=row??defaults[f];m=0;go(0)}
document.addEventListener('click',async ev=>{
 const dot=ev.target.closest('[data-point]');if(dot){stopSeries();choose(+dot.dataset.point,true);return}
 const a=ev.target.closest('[data-act]');if(!a)return;
 const [action,arg,v]=a.dataset.act.split(':'),n=Number(arg);
 switch(action){
 case 'tone':recolor(n);render();break;case 'surface':$('#surface').scrollIntoView();break;case 'electrode':electrode=n;sem();sync();break;case 'mode':mode=n;sem();sync();break;case 'cut':cut=n;sem();sync();break;case 'lang':lang=!lang;render();break;
 case 'share':share();break;
 case 'copy':{
 const input=$('#shareUrl');input.select();let ok=false;
 try{await navigator.clipboard.writeText(input.value);ok=true}catch{ok=document.execCommand('copy')}
 $('#copied').textContent=ok?t('Copied','已复制'):t('Select the text and copy it manually.','请手动复制选中文本。');break}
 case 'restore':{
 const code=$('#shareUrl').value.split('#').at(-1).trim();
 if(!keys.includes(code.split('?')[0])){$('#copied').textContent=t('Unknown view code','视图代码无效');break}
 modal.close();location.hash=code;break}
 case 'close':modal.close();break;
 case 'spot':part(n);break;
 case 'fig':figure(arg);break;
 case 'lens':{
 const pane=$('.zoom');pane.classList.remove('large');
 if($('#lens')){$('#lens').remove();pane.onpointermove=pane.onpointerdown=null;pane.classList.remove('looking');a.classList.remove('primary');break}
 pane.classList.add('looking');a.classList.add('primary');
 const lens=document.createElement('div'),img=pane.querySelector('img');lens.id='lens';pane.append(lens);
 lens.style.backgroundImage='url("'+img.src+'")';
 const move=e=>{
 const r=img.getBoundingClientRect(),b=pane.getBoundingClientRect(),x=Math.max(0,Math.min(r.width,(e?.clientX??r.left+r.width/2)-r.left)),y=Math.max(0,Math.min(r.height,(e?.clientY??r.top+r.height/2)-r.top));
 lens.style.left=r.left-b.left+x+pane.scrollLeft+'px';lens.style.top=r.top-b.top+y+pane.scrollTop+'px';lens.style.backgroundSize=r.width*3+'px '+r.height*3+'px';lens.style.backgroundPosition=(76-3*x)+'px '+(76-3*y)+'px'
 };pane.onpointermove=move;pane.onpointerdown=move;move();break}
 case 'zoom':if($('#lens'))$('[data-act="lens"]').click();$('.zoom').classList.toggle('large');break;
 case 'motion':paused=!paused;if(paused)$('#cell').pauseAnimations();else $('#cell').unpauseAnimations();a.textContent=paused?t('Resume','继续动画'):t('Pause','暂停动画');break;
 case 'step':stopSeries();choose(n);break;
 case 'run':if(playing)stopSeries();else{a.textContent=t('Stop','停止');choose(0);playing=setInterval(()=>{if(i===groups[f].length-1)stopSeries();else choose(i+1)},1800)}break;
 case 'factor':baseline=0;f=n;i=defaults[f];explore();sync();break;
 case 'row':stopSeries();choose(n);break;
 case 'compare':compare();break;
 case 'topic':topic=n;mechanism();sync();break;
 case 'stage':stage=n;pilot();sync();break;
 case 'db':case 'source':db=action==='db'?n:sets.indexOf(arg);sort=-1;dir=1;query='';if(page!==3)go(3);else{library();sync()}break;
 case 'jump':jump(n);break;
 case 'lookup':jump(n,groups[n].indexOf(groups.flat()[+v]));break;
 case 'sort':dir=sort===n?-dir:1;sort=n;refreshTable();sync();break;
 case 'clear':query='';library();sync();break;
 case 'csv':csv(filtered(),'Atlas-'+sets[db]);break;
 case 'export':show(t('Export series','导出本组数据'),'<div class="stack"><p>'+axis()+' · '+t('Table ','表 ')+ref()+'</p>'+btn('series',t('All 11 metrics · CSV','全部 11 项指标 · CSV'),'download','outline wide')+btn('svg',t('Current chart · SVG','当前图表 · SVG'),'chart','outline wide')+btn('print',t('Print view / Save PDF','打印页面或保存 PDF'),'image','outline wide')+'<p class="small">'+t('The chart shows reported means only. Consult the draft source notes before citation.','图中仅展示报告均值。引用前请核对页面中的稿件差异说明。')+'</p></div>');break;
 case 'series':csv(labData(groups[f]),'Atlas-'+ref()+'-'+fkeys[f]);modal.close();break;
 case 'svg':download(draw(true),'image/svg+xml;charset=utf-8','Atlas-'+ref()+'-'+fkeys[f]+'-'+m+'.svg');modal.close();break;
 case 'print':modal.close();window.print();break
 }
 if(['factor','db','topic','stage','sort','row'].includes(action)&&ev.detail===0)$('[data-act="'+a.dataset.act+'"]')?.focus({preventScroll:true})
});
document.addEventListener('change',ev=>{
 const id=ev.target.id;if(id==='base'){baseline=+ev.target.value;updateLab();sync()}if(id==='metric'){m=+ev.target.value;explore();sync();$('#metric').focus({preventScroll:true})}
 if(id==='A'||id==='B')diff()
});
document.addEventListener('input',ev=>{if(ev.target.id==='scrub'){stopSeries();choose(+ev.target.value)}if(ev.target.id==='query'){query=ev.target.value;refreshTable();sync()}});
document.addEventListener('keydown',ev=>{
 const dot=ev.target.closest('[data-point]');if(!dot)return;
 if(['ArrowLeft','ArrowRight','Enter',' '].includes(ev.key)){ev.preventDefault();choose(+dot.dataset.point+(ev.key==='ArrowLeft'?-1:ev.key==='ArrowRight'?1:0),true)}
});
document.addEventListener('pointerover',e=>{const dot=e.target.closest('[data-point]');if(dot&&e.pointerType==='mouse'){
 const j=+dot.dataset.point;readout(j);
 const tooltip=document.createElement('div');tooltip.id='tip';tooltip.setAttribute('aria-hidden','true');
 tooltip.innerHTML='<b>'+val(j)+' '+xunit[f]+'</b>'+metricSets[m].map((c,n)=>'<div class="series">'+keyMark(n)+signs[c]+' '+groups[f][j][c]+' '+units[c]+'</div>').join('');
 $('#plot').append(tooltip);
 const r=dot.getBoundingClientRect(),p=$('#plot').getBoundingClientRect();
 tooltip.style.left=Math.min(Math.max(0,r.left+r.width/2-p.left-tooltip.offsetWidth/2),p.width-tooltip.offsetWidth)+'px';
}});
document.addEventListener('pointerout',e=>{if(e.target.closest('[data-point]'))$('#tip')?.remove();if(e.target.closest('[data-point]')&&!e.relatedTarget?.closest?.('[data-point]')&&$('#readout'))readout()});
window.addEventListener('hashchange',()=>{if(modal.open)modal.close();parse();render()});
window.addEventListener('resize',()=>{if(!page){draw();readout()}});
let price=.5,baseline=0,playing=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
function reactor(){
 const row=groups[f][i],ratio=f===0?+val(i):2,mesh=f===5?+val(i):0;
 const h=f===7?148:Math.round(148/ratio),y=157-h/2;
 const line=(s,c,w=1)=>'<path d="'+s+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>';
 const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
 const label=(x,y,v,color='#faf7f2')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+color+'" font-size="14">'+v+'</text>';
 const anim=(d,sec,offset)=>'<animateMotion dur="'+sec+'s" begin="-'+offset+'s" repeatCount="indefinite" path="'+d+'"/>';
 const ox=f===4?6+i*5:11;
 return `<svg id="cell" viewBox="0 0 560 378" role="img" aria-label="${t('Conceptual divided cell with external recirculation','带外循环的分隔式电解槽示意图')}">
 <defs>
 <linearGradient id="bath" x2="0" y2="1"><stop stop-color="#66696b"/><stop offset="1" stop-color="#454748"/></linearGradient>
 <linearGradient id="metal"><stop stop-color="#7595aa"/><stop offset=".48" stop-color="#e3eef0"/><stop offset="1" stop-color="#658797"/></linearGradient>
 <radialGradient id="gas" cx=".35" cy=".25" r=".8"><stop stop-color="white"/><stop offset=".34" stop-color="#bdcfea" stop-opacity=".28"/><stop offset="1" stop-color="#bbd8ec" stop-opacity=".8"/></radialGradient>
 <pattern id="net" width="${mesh?35/mesh:5}" height="${mesh?35/mesh:5}" patternUnits="userSpaceOnUse"><path d="M0 40V0H40" stroke="#d5f4fc" stroke-width="1.7" fill="none"/></pattern>
 </defs>
 <rect x="62" y="63" width="436" height="204" rx="12" fill="url(#bath)"/>
 <path d="M62 45V255Q62 267 74 267H486Q498 267 498 255V45" stroke="#8cb7c5" fill="none" stroke-width="2"/>
 <path d="M62 64q50 -6 106 0t112 0t110 0t108 0" stroke="#dadada" fill="none"/>
 <rect x="185" y="288" width="190" height="76" rx="5" stroke="#d5dfe1" fill="#434d54"/>
 <path d="M186 318H374V361H186Z" fill="#516978"/>
 ${label(280,310,t('Mixing reservoir','共用混合槽'))}
 ${label(280,345,t('Mixed electrolyte','混合电解液'))}
 ${[false,true].map(right=>'<g'+(right?' transform="translate(560 0) scale(-1 1)"':'')+'>'+
 line('M62 102H14V304H185','#98cce5',3)+line('M185 346H42V231H62','#a5ddc6',3)+
 '<path d="M7 181h14l-7 14zM68 297v14l14-7z" fill="#98cce5"/><path d="M49 274H35l7-14zM83 339v14l-14-7z" fill="#a5ddc6"/>'+
 repeat(6,j=>'<circle r="3" fill="#fff">'+anim('M62 102H14V304H185',6,j)+'</circle>')+
 repeat(4,j=>'<circle r="3" fill="#fff">'+anim('M185 346H42V231H62',4,j)+'</circle>')+
 '<circle cx="133" cy="346" r="15" stroke="#a5ddc6" stroke-width="2" fill="#263d44"/><path d="M124 346l15-9v18z" fill="#a5ddc6"/></g>').join('')}
 ${label(133,330,t('Pump','泵送'))}${label(427,330,t('Pump','泵送'))}
 ${repeat(9,j=>line('M145 '+(90+j*17)+' C245 '+(90+j*17)+' 330 '+(90+j*17)+' 407 '+(y+h*j/8),'#d9d7cc66'))}
 <rect x="275" y="40" width="10" height="227" fill="#b1dcdf" opacity=".75"/>
 <path d="M136 43V157 M417 43V157" stroke="#93afbe" stroke-width="5"/>
 <rect x="126" y="83" width="20" height="148" rx="2" fill="url(#metal)"/>
 <rect x="405" y="${y}" width="24" height="${h}" rx="1" stroke="#b7e5ec" fill="${mesh?'url(#net)':'url(#metal)'}"/>
 ${label(136,28,'+ '+(f===7&&i<2?'Ti/IrO₂–RuO₂':'Ti/Ti₄O₇'))}
 ${label(280,28,'Nafion 117')}${label(417,28,'− '+(f===7&&i%2?'Ti':mesh?mesh+' mesh SS':'SS'))}
 ${repeat(ox,j=>'<circle r="3.8" fill="#f4b17d">'+anim('M148 '+(98+j*37%118)+' Q'+(167+j*13%90)+' 137 64 102',4+j%4,j*1.7)+'</circle>')}
 ${repeat(6,j=>'<circle r="3.5" fill="#f4b17d">'+anim('M498 231 Q460 '+(220-j*22)+' 430 '+(y+h*(j+1)/7),4,j*.72)+'</circle>')}
 ${repeat(32,j=>'<circle fill="url(#gas)" r="'+(2+j%5)+'" stroke="#bafaff" stroke-width=".6">'+anim('M'+(j%2?400:434)+' '+(y+h*(1+j%8)/9)+' q'+(j%2?-12:10)+' -13 '+(j%2?-14:15)+' -29 T'+(j%2?373-j%18:455+j%17)+' 60',(3.2+j%3)*6/+row[8],j*1.23)+'</circle>')}
 ${label(205,249,'OCl⁻','#fac195')}${label(362,249,'H₂','#d6eaff')}
 </svg>`
}
function lab(){
 $('#lab').innerHTML='<div class="apparatus"><div class="bar"><b>'+t('Reactor view','反应器视图')+'</b><button data-act="motion">'+(paused?t('Resume','继续动画'):t('Pause','暂停动画'))+'</button></div><div id="drawing"></div><div class="caption">'+t('Fig. S3a · Mirrored schematic. Pump symbols show flow branches, not pump count.','图 S3a 左右镜像示意。泵送标记表示回流支路，不代表泵的数量。')+' '+figBtn('S3','outline')+'</div></div><div class="controls"><div class="bar"><div class="eyebrow">'+t('Experiment replay','实验回放')+'</div>'+btn('run',playing?t('Stop','停止'):t('▶ Play series','▶ 播放本组'),'','outline')+'</div><div id="level"></div><input type="range" min="0" step="1" value="'+i+'" max="'+(groups[f].length-1)+'" id="scrub" aria-label="'+axis()+'"><div class="bar ticks">'+groups[f].map((r,j)=>btn('step:'+j,val(j))).join('')+'</div><div class="bar small"><span>'+t('Compare with','选择参照')+'</span>'+select('base',groups[f].map((r,j)=>val(j)),baseline,t('Reference','参照'))+'</div><div id="changes"></div></div>';
 updateLab()
}
function updateLab(){
 $('#drawing').innerHTML=reactor();if(paused)$('#cell').pauseAnimations();
 $('#level').textContent=factor()[f]+' · '+val(i)+' '+xunit[f];$('#scrub').value=i;
 document.querySelectorAll('.ticks button').forEach((b,n)=>b.classList.toggle('selected',n===i));
 $('#changes').innerHTML=[9,4,2,8].map(c=>{
 let a=groups[f][i][c],d=+a-groups[f][baseline][c];
 return '<div><span>'+names()[c]+'</span><strong>'+a+' '+units[c]+'</strong><small>Δ '+(d>0?'+':'')+d.toFixed(2)+' '+(units[c]==='%'?t('pp','百分点'):units[c])+'</small></div>'
 }).join('')
}
function stopSeries(){clearInterval(playing);playing=false;const b=$('[data-act="run"]');if(b)b.textContent=t('▶ Play series','▶ 播放本组')}

function sensitivity(){
 const box=document.createElement('section');box.className='panel soft stack';
 $('#main .pair').after(box);
 box.innerHTML='<h3>'+t('Electricity price sensitivity','电价敏感性分析')+'</h3><p>'+t('What would the electricity component cost at your tariff?','按你设定的电价，每去除一千克 TOC 对应多少净电量折算费用？')+'</p><div class="bar"><label for="price">'+t('Tariff','电价')+'</label><b id="tariff"></b></div><input type="range" id="price" min="0" max="1" step=".01" value=".5"><div id="charges"></div><p class="small">'+t('Scenario only. Reported net electricity × tariff, with no further H₂ credit. This proxy differs from reported treatment cost. Both sources are shown because net electricity figures differ.','仅作情景分析。以净电耗乘电价，不再扣除氢气收益。折算费用与原稿处理成本口径不同。因两处净电耗不一致，分别计算。')+'</p>';
 $('#price').value=price;$('#price').oninput=()=>{
 const p=+$('#price').value;price=p;sync();$('#tariff').textContent=p.toFixed(2)+' RMB/kWh';
 $('#charges').innerHTML=[+DATA.pilot[stage+1][4],+DATA.S10[11+stage][4]].map((e,j)=>'<div class="bar">'+(j?'S10':t('Results','正文'))+' · '+e+' kWh/kg TOC<strong>'+(e*p).toFixed(2)+' RMB/kg TOC</strong></div><div class="track"><div style="background:'+(j?'var(--other)':'var(--teal)')+';width:'+100*e*p/31+'%"></div></div>').join('')
 };$('#price').oninput()
}

let electrode=0,mode=0,cut=50;
function sem(){
 const x=8+2*electrode,ids=['S'+x,'S'+(x+1)],bar=electrode?50:10;
 const titles=[t('Fresh','电解前'),t('After 60 h','电解 60 h 后')].map((s,n)=>s+' · '+fid(ids[n]));
 const frame=n=>'<div class="scope"><img draggable="false" src="'+media(ids[n])+'" alt="'+titles[n]+'"></div>';
 $('#surface').innerHTML='<div class="bar"><h3>'+t('Electrode surfaces before and after cycling','循环电解前后的电极形貌')+'</h3><span>'+t('Five 12 h cycles','5 个周期，每周期 12 h')+' · SEM / EDS</span></div><p class="copy">'+t('The 60 h test used the Ti/Ti₄O₇ anode and 2205 stainless steel cathode. The images refer to this pair regardless of the selection in the 2 h screening plot above.','60 h 稳定性实验采用 Ti/Ti₄O₇ 阳极和 2205 不锈钢阴极。下方图像仅对应这一组合，不随上方 2 h 筛选实验的选项变化。')+'</p>'+
 tabs([t('2205 SS cathode','2205 不锈钢阴极'),t('Ti/Ti₄O₇ anode','Ti/Ti₄O₇ 阳极')],electrode,'electrode')+
 '<div class="bar"><div class="actions">'+[t('Drag to compare','拖动对比'),t('Side by side','并排查看')].map((label,k)=>btn('mode:'+k,label,'',mode===k?'primary':'outline')).join('')+'</div><span>'+t('Scale bars','标尺')+' · '+bar+' μm</span></div>'+
 '<div class="semwrap '+(electrode?'anode':'steel')+'"><div class="bar semlabels">'+titles.map((s,n)=>btn('fig:'+ids[n],s+' ↗','','text')).join('')+'</div>'+
 (mode?'<div class="semdual">'+frame(0)+frame(1)+'</div>':'<div class="curtain">'+frame(1)+'<div class="before">'+frame(0)+'</div><div class="divider"><b>↔</b></div><input aria-label="'+t('Visible fraction of fresh surface','电解前图像显示比例')+'" id="cut" type="range" min="0" max="100" value="'+cut+'"></div><div class="bar semtools">'+[0,50,100].map((v,n)=>btn('cut:'+v,[t('After only','仅后图'),t('Reset','复位'),t('Before only','仅前图')][n],'','text')).join('')+'</div>')+
 '</div><p class="copy">'+t('Overview panels from the original figures. The fields are not registered. Compare surface texture, not individual features across the divider.','对照区截取原图中的 SEM 总览。两个视野未配准，适合比较整体纹理，不能逐点追踪同一位置的变化。')+'</p><h3>'+t('Full SEM and elemental maps','完整 SEM 图和元素分布图')+'</h3><div class="pair">'+ids.map((id,n)=>'<section><b>'+titles[n]+'</b>'+mini(id)+'</section>').join('')+'</div><p class="small">'+t('Image source','图件来源')+' · <a class="text" href="https://yurizhang99.github.io/asymmetric-electrode-h2/" target="_blank" rel="noopener">Supplementary Figs. S8–S11 ↗</a></p>';
 if(!mode){$('#cut').oninput=e=>{cut=+e.target.value;$('.curtain').style.setProperty('--cut',cut+'%');sync()};$('.curtain').style.setProperty('--cut',cut+'%')}
}
parse();render();
