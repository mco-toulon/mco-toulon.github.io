/* Fiche « compte rendu d'activité » (CRA) – BTS MCO, épreuve DRCVC.
   buildCRA(docx, d) renvoie un docx.Document ; utilisable dans le navigateur et avec Node. */
(function(root){
const COMP=[
 ['Assurer la veille informationnelle',['Rechercher et mettre à jour l’information','Mobiliser les ressources numériques','Sélectionner l’information','Hiérarchiser l’information','Analyser l’information','Exploiter l’information pour la prise de décision']],
 ['Réaliser et exploiter des études commerciales',['Construire une méthodologie','Recueillir les données','Exploiter les résultats']],
 ['Vendre dans un contexte omnicanal',['Préparer la vente','Accueillir le client','Conseiller','Argumenter','Conclure la vente']],
 ['Entretenir la relation client',['Suivre les évolutions des attentes du client','Évaluer l’expérience client','Accompagner le client','Fidéliser la clientèle','Accroître la « valeur client »']]
];
function buildCRA(D,d){
  const {Document,Paragraph,TextRun,Table,TableRow,TableCell,WidthType,ShadingType,AlignmentType,BorderStyle,Footer,PageNumber}=D;
  const NAVY='1F3A5F',ORANGE='E8590C',LIGHT='F2F5F9',PEACH='FDE7DA',F='Calibri',W=9866;
  const blank=!!d.blank;
  const run=(t,o={})=>new TextRun({text:t,font:F,size:o.size||21,bold:o.bold,italics:o.it,color:o.color});
  const P=(t,o={})=>new Paragraph({spacing:{after:o.after??80,before:o.before||0},alignment:o.align,children:[run(t,o)]});
  const B={style:BorderStyle.SINGLE,size:4,color:'C9D3DF'};
  const empt=n=>Array.from({length:n||3},()=>new Paragraph({spacing:{before:100,after:100},children:[run(' ')]}));
  const lines=(t,n,inCell)=>{const v=(t||'').trim(); if(v) return v.split(/\n/).map(x=>P(x)); if(inCell) return empt(n);
    return [new Table({width:{size:W,type:WidthType.DXA},columnWidths:[W],borders:{top:B,bottom:B,left:B,right:B},rows:[new TableRow({children:[new TableCell({width:{size:W,type:WidthType.DXA},children:empt(n)})]})]})];};
  
  const borders={top:B,bottom:B,left:B,right:B,insideHorizontal:B,insideVertical:B};
  const cell=(ch,o={})=>new TableCell({width:{size:o.w,type:WidthType.DXA},columnSpan:o.span,shading:o.fill?{type:ShadingType.CLEAR,fill:o.fill,color:'auto'}:undefined,margins:{top:60,bottom:60,left:100,right:100},children:Array.isArray(ch)?ch:[ch]});
  const tbl=(rows,ws)=>new Table({width:{size:W,type:WidthType.DXA},columnWidths:ws,borders,rows});
  const head=(cols,ws)=>new TableRow({tableHeader:true,children:cols.map((c,i)=>cell(P(c,{bold:true,color:'FFFFFF',size:19,after:0}),{w:ws[i],fill:NAVY}))});
  const H=(n,t)=>new Paragraph({spacing:{before:260,after:120},keepNext:true,children:[new TextRun({text:` ${n} `,bold:true,color:'FFFFFF',font:F,size:23,shading:{type:ShadingType.CLEAR,fill:ORANGE,color:'auto'}}),run('  '+t,{bold:true,size:25,color:NAVY})]});
  const v=(x)=>(x||'').trim();
  const out=[];
  out.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:40},children:[run('B.T.S. MANAGEMENT COMMERCIAL OPÉRATIONNEL – Session '+(d.session||'2027'),{bold:true,size:20,color:NAVY})]}));
  out.push(new Paragraph({alignment:AlignmentType.CENTER,spacing:{after:40},children:[run('DÉVELOPPEMENT DE LA RELATION CLIENT ET VENTE CONSEIL',{bold:true,size:22,color:ORANGE})]}));
  out.push(new Paragraph({alignment:AlignmentType.CENTER,shading:{type:ShadingType.CLEAR,fill:NAVY,color:'auto'},spacing:{after:160},children:[run('COMPTE RENDU D’ACTIVITÉ N° '+(v(d.num)||'…'),{bold:true,size:30,color:'FFFFFF'})]}));
  if(v(d.titre)||blank) out.push(P(v(d.titre)||'Titre de l’activité : ……………………………………………………………………………',{bold:true,size:24,color:NAVY,align:AlignmentType.CENTER,after:160}));
  const id=[['Candidat(e)',d.candidat],['Unité commerciale',d.uc],['Intitulé de l’activité (bloc de compétences)',d.bloc],['Période / durée',d.periode],['Cadre de réalisation',d.cadre]];
  out.push(tbl(id.map(([a,b])=>new TableRow({children:[cell(P(a,{bold:true,size:20,after:0,color:NAVY}),{w:3000,fill:LIGHT}),cell(P(v(b)||(blank?'':'—'),{size:20,after:0}),{w:6866})]})),[3000,6866]));
  // 1 compétences
  out.push(H(1,'Compétences mobilisées'));
  const ws=[2300,3300,1066,3200]; const rows=[head(['Bloc de compétences','Compétence','Mobilisée','Preuve dans l’activité'],ws)];
  COMP.forEach(([bl,cs],i)=>cs.forEach((c,j)=>{const k=i+'-'+j;const on=d.comp&&d.comp[k];
    rows.push(new TableRow({children:[cell(P(j===0?bl:'',{bold:true,size:18,after:0,color:NAVY}),{w:ws[0],fill:j===0?LIGHT:undefined}),cell(P(c,{size:18,after:0}),{w:ws[1]}),cell(P(on?'☒':'☐',{size:22,after:0,align:AlignmentType.CENTER}),{w:ws[2]}),cell(P(on?v(d.preuve&&d.preuve[k]):'',{size:18,after:0}),{w:ws[3]})]}));}));
  out.push(tbl(rows,ws));
  out.push(H(2,'Contexte professionnel')); out.push(...lines(d.contexte,5));
  out.push(H(3,'Problématique')); out.push(...lines(d.problematique,2));
  out.push(H(4,'Objectifs poursuivis'));
  const ow=[1900,4966,3000]; const orows=[head(['Nature','Objectif','Indicateur / seuil'],ow)];
  const obj=(d.objectifs||[]).filter(o=>v(o.o)); const ol=obj.length?obj:Array.from({length:4},()=>({n:'',o:'',i:''}));
  ol.forEach(o=>orows.push(new TableRow({children:[cell(P(o.n||'',{size:19,after:0}),{w:ow[0]}),cell(P(o.o||'',{size:19,after:0}),{w:ow[1]}),cell(P(o.i||'',{size:19,after:0}),{w:ow[2]})]})));
  out.push(tbl(orows,ow));
  out.push(H(5,'Moyens et techniques mis en œuvre')); out.push(...lines(d.moyens,3));
  out.push(H(6,'Méthodologie')); out.push(...lines(d.methodo,5));
  out.push(H(7,'Résultats obtenus')); out.push(...lines(d.resultats,4));
  out.push(H(8,'Analyse'));
  out.push(tbl([head(['Forces / opportunités','Faiblesses / menaces'],[4933,4933]),new TableRow({children:[cell(lines(d.forces,5,true),{w:4933}),cell(lines(d.faiblesses,5,true),{w:4933})]})],[4933,4933]));
  out.push(H(9,'Préconisations'));
  const pw=[4166,1500,1600,2600]; const prows=[head(['Action','Priorité','Délai','Indicateur de suivi'],pw)];
  const pre=(d.precos||[]).filter(o=>v(o.a)); const pl=pre.length?pre:Array.from({length:4},()=>({a:'',p:'',d:'',i:''}));
  pl.forEach(o=>prows.push(new TableRow({children:[cell(P(o.a||'',{size:19,after:0}),{w:pw[0]}),cell(P(o.p||'',{size:19,after:0}),{w:pw[1]}),cell(P(o.d||'',{size:19,after:0}),{w:pw[2]}),cell(P(o.i||'',{size:19,after:0}),{w:pw[3]})]})));
  out.push(tbl(prows,pw));
  out.push(H(10,'Annexes à joindre')); out.push(...lines(d.annexes,3));
  return new Document({creator:'BTS MCO Toulon',title:'Compte rendu d’activité DRCVC',
    styles:{default:{document:{run:{font:F,size:21}}}},
    sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:1000,bottom:1000,left:1020,right:1020}}},
      footers:{default:new Footer({children:[new Paragraph({alignment:AlignmentType.CENTER,children:[run('BTS MCO – DRCVC – Compte rendu d’activité – page ',{size:16,color:'8C8C8C'}),new TextRun({children:[PageNumber.CURRENT],font:F,size:16,color:'8C8C8C'})]})]})},
      children:out}]});
}
root.CRA={COMP,buildCRA};
if(typeof module!=='undefined')module.exports=root.CRA;
})(typeof window!=='undefined'?window:globalThis);
