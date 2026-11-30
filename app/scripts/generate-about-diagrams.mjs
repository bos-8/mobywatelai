import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {GpuCard} from 'react-bootstrap-icons';
import {TARGET_ARCHITECTURE,AWS_ARCHITECTURE,ONPREM_ARCHITECTURE,ONPREM_DATA} from '../src/config/project.ts';

// Editable diagrams.net sources. Icons are embedded so editing works offline.
const app=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(app,'public','architecture');
const xml=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const iconData={};
const tones={blue:{fill:'#eef5ff',stroke:'#356cb0'},purple:{fill:'#f5efff',stroke:'#7850a8'},amber:{fill:'#fff6e8',stroke:'#a87323'},teal:{fill:'#edf9f2',stroke:'#278357'},cyan:{fill:'#edf9fb',stroke:'#278398'}};
for(const icon of ['laptop','server','database','cloud','gear','lock'])iconData[icon]='data:image/png,'+(await readFile(path.join(out,'drawio',icon+'.png'))).toString('base64');
iconData.gpu='data:image/svg+xml,'+encodeURIComponent(renderToStaticMarkup(createElement(GpuCard,{width:48,height:48,color:'#315f9b'})));
await mkdir(out,{recursive:true});
for(const locale of ['pl','en','de']){
  const {about}=JSON.parse(await readFile(path.join(app,'src','i18n',locale,'about.json'),'utf8'));
  const diagrams=[];
  for(const [kind,nodes]of [['target',TARGET_ARCHITECTURE],['aws',AWS_ARCHITECTURE],['onprem',[...ONPREM_ARCHITECTURE,...ONPREM_DATA]]]){
    const copy=about[kind],cells=[];
    cells.push('<mxCell id="0"/><mxCell id="1" parent="0"/>');
    const textCell=(id,value,x,y,width,height,fontSize)=>'<mxCell id="'+id+'" value="'+xml(value)+'" style="text;html=0;align=left;verticalAlign=middle;whiteSpace=wrap;fontFamily=Arial;fontSize='+fontSize+';" vertex="1" parent="1"><mxGeometry x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" as="geometry"/></mxCell>';
    cells.push(textCell('title',copy.title,32,20,1100,60,24));
    cells.push(textCell('status',copy.status+(kind==='aws'?' · eu-central-1':''),32,82,1100,30,13));
    nodes.forEach((node,index)=>{
      const lower=kind==='onprem'&&index>=ONPREM_ARCHITECTURE.length;
      const x=lower?262+(index-ONPREM_ARCHITECTURE.length)*230:32+index*230,y=lower?450:140,id='node-'+index,info=copy.nodes[node.id];
      const label='<b>'+info.title+'</b><br><br>'+info.description+(node.planned?'<br><br>'+about.diagram.planned:'');
      const tone=tones[node.tone]??tones.blue;
      cells.push('<mxCell id="'+id+'" value="'+xml(label)+'" style="rounded=1;whiteSpace=wrap;html=1;align=center;verticalAlign=bottom;spacingBottom=16;spacingLeft=12;spacingRight=12;fillColor='+tone.fill+';strokeColor='+tone.stroke+';fontColor=#172033;fontSize=12;fontFamily=Arial;'+(node.planned?'dashed=1;':'')+'" vertex="1" parent="1"><mxGeometry x="'+x+'" y="'+y+'" width="200" height="220" as="geometry"/></mxCell>');
      const image=iconData[node.icon==='bielki'?'cloud':node.icon];
      cells.push('<mxCell id="'+id+'-icon" value="" style="shape=image;image='+image+';aspect=fixed;" vertex="1" parent="1"><mxGeometry x="'+(x+76)+'" y="'+(y+18)+'" width="48" height="48" as="geometry"/></mxCell>');
    });
    const edges=kind==='onprem'?[[0,1],[1,2],[2,3],[1,4],[4,5],[5,6]]:nodes.slice(0,-1).map((_,index)=>[index,index+1]);
    edges.forEach(([source,target],index)=>{
      const vertical=kind==='onprem'&&source===1&&target===4;
      const ports=vertical?'exitX=0.5;exitY=1;entryX=0.5;entryY=0;':'exitX=1;exitY=0.5;entryX=0;entryY=0.5;';
      cells.push('<mxCell id="edge-'+index+'" value="" style="edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;endArrow=block;endFill=1;'+(kind==='onprem'?'startArrow=block;startFill=1;':'')+'strokeColor=#687386;'+ports+'" edge="1" parent="1" source="node-'+source+'" target="node-'+target+'"><mxGeometry relative="1" as="geometry"/></mxCell>');
    });
    cells.push(textCell('caption',copy.caption,32,kind==='onprem'?710:392,kind==='onprem'?1000:Math.max(800,nodes.length*230-30),100,13));
    if(kind==='target')cells.push(textCell('database-scope',copy.databaseText,32,510,1120,110,13));
    else if(kind==='onprem'){
      cells.push(textCell('backend-branch',copy.branchTitle,32,395,200,70,12));
      cells.push(textCell('local-scope',copy.scope,32,825,1000,110,13));
    }else cells.push(textCell('data-scope',copy.dataNote,32,510,1000,110,13));
    diagrams.push('<diagram id="'+kind+'" name="'+xml(copy.status)+'"><mxGraphModel dx="1200" dy="1000" grid="1" gridSize="10" page="1" pageScale="1" pageWidth="1300" pageHeight="'+(kind==='onprem'?1000:800)+'"><root>'+cells.join('')+'</root></mxGraphModel></diagram>');
  }
  const file=path.join(out,'about-'+locale+'.drawio');
  await writeFile(file,'<?xml version="1.0" encoding="UTF-8"?>\n<mxfile host="app.diagrams.net">'+diagrams.join('')+'</mxfile>\n');
  console.log(path.relative(app,file));
}
