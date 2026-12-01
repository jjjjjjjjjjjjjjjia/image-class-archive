import {noisePhotoId, renderNoise} from './noise-effect.js';
const graph=document.querySelector('.map-container');
const preview=document.createElement('button');preview.type='button';preview.className='node-hover-photo';preview.setAttribute('aria-label','Open source image information');
let activeNode,showTimer,hideTimer,sourcePhoto,activeWord='',activeCategory='',generation=0;
const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
const sourceReady=window.ArchivePhotoReady.then(context=>{sourcePhoto=context.current;return sourcePhoto}).catch(()=>null);
let activePhoto, activeNoise=false;
const isNoise=(p,word,uri)=>p?.id===noisePhotoId&&(uri==='nodes/visual-mutation'||/^(?:Visual Mutation|Noise)$/i.test(word));
const keywordBank=fetch('/propagation-assets/categories.json').then(r=>r.json()).then(groups=>new Set(groups.flatMap(g=>g.words))).catch(()=>new Set());
const panel=document.createElement('dialog');panel.className='image-info-panel';panel.setAttribute('aria-label','Source image information');const top=el('div');top.className='image-info-top';top.append(el('span','Source Image'));const close=el('button','Close');close.type='button';close.onclick=()=>panel.close();top.append(close);const body=el('section');body.className='image-info-body';panel.append(top,body);document.body.append(panel);
function dismiss(){generation++;clearTimeout(showTimer);clearTimeout(hideTimer);activeNode?.classList.remove('preview-active');activeNode=undefined;preview.remove();preview.replaceChildren()}
function deferHide(){clearTimeout(hideTimer);hideTimer=setTimeout(dismiss,300)}
async function show(node){const request=generation;await sourceReady;const data=window.archiveGraphController?.find(node.dataset.uri),p=window.ArchivePhotoContext?.find(data?._photoId)||sourcePhoto;if(!p?.src||activeNode!==node||!node.isConnected||request!==generation)return;const image=el('img');image.src=p.src;image.alt=p.title;
try{await image.decode()}catch{return}
if(activeNode!==node||request!==generation||!node.isConnected)return;
const rect=node.getBoundingClientRect(),center=rect.left+rect.width/2;
const width=Math.min(150,innerWidth-24,150*image.naturalWidth/image.naturalHeight);
const height=width*image.naturalHeight/image.naturalWidth;
const clamped=Math.max(width/2+12,Math.min(innerWidth-width/2-12,center));
preview.style.width=width+'px';
preview.style.setProperty('--preview-shift',(clamped-center)+'px');
preview.classList.toggle('below',rect.top<height+27 && innerHeight-rect.bottom>rect.top);
activePhoto=p;activeWord=node.querySelector('.node-label h2')?.textContent?.trim()||'Source Image';activeNoise=isNoise(p,activeWord,node.dataset.uri);let thumbnail=image;if(activeNoise){try{const canvas=el('canvas');renderNoise(canvas,image,1);canvas.setAttribute('aria-hidden','true');thumbnail=canvas}catch{}}preview.replaceChildren(thumbnail);activeCategory=node.querySelector('.node-label h3')?.textContent?.trim()||'Original image state';preview.setAttribute('aria-label','Open source image information for '+activeWord);node.classList.add('preview-active');node.append(preview)}
function begin(node){clearTimeout(hideTimer);if(activeNode===node)return;dismiss();activeNode=node;showTimer=setTimeout(()=>show(node),800)}
graph.addEventListener('pointerover',e=>{if(e.pointerType==='touch'||e.buttons)return;const node=e.target.closest('.node');if(node&&node.querySelector('.node-inner'))begin(node)});
graph.addEventListener('pointerout',e=>{if(!activeNode||!activeNode.contains(e.target))return;if(activeNode.contains(e.relatedTarget))return;deferHide()});
preview.addEventListener('pointerenter',()=>clearTimeout(hideTimer));preview.addEventListener('pointerleave',e=>{if(!activeNode?.contains(e.relatedTarget))deferHide()});
for(const type of ['pointerdown','mousedown','touchstart'])preview.addEventListener(type,e=>e.stopPropagation());
preview.addEventListener('click',async e=>{e.preventDefault();e.stopPropagation();await sourceReady;if(!activePhoto)return;const p=activePhoto,word=activeWord,category=activeCategory,noise=activeNoise,selected=window.archiveGraphController?.find(activeNode?.dataset.uri);renderImagePanel(p,word,category,selected,await keywordBank,noise);dismiss();panel.showModal()});

function imageComparison(p) {
  const figure=el('figure');
  figure.className='image-compare';
  const stage=el('div');
  stage.className='image-compare-stage';
  const original=el('img'), treated=el('img');
  original.src=treated.src=p.src;
  original.alt=p.title;
  treated.alt='';
  treated.className='compare-tinted';
  stage.append(original,treated);
  const controls=el('label');
  controls.className='image-compare-controls';
  controls.append(el('span','Context Migration · tone study'));
  const slider=el('input');
  slider.type='range';
  slider.min='0';
  slider.max='100';
  slider.value='0';
  slider.setAttribute('aria-label','Reveal the tone study');
  const key=el('span');
  key.className='image-compare-key';
  key.append(el('span','Source'),el('span','Tone study'));
  const output=el('output');
  function update(){
    stage.style.setProperty('--comparison',slider.value+'%');
    output.value=slider.value+'% tone study';
    slider.setAttribute('aria-valuetext',output.value);
  }
  slider.addEventListener('input',update);
  update();
  controls.append(slider,key,output);
  figure.append(stage,controls);
  return figure;
}


function noiseComparison(p, current) {
  const figure=el('figure');
  figure.className='image-compare';
  const image=el('img');
  image.src=p.src;
  image.alt=p.title;
  const canvas=el('canvas');
  canvas.className='noise-canvas';
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',p.title+' with localised grain');
  canvas.hidden=true;
  const controls=el('label');
  controls.className='image-compare-controls';
  controls.append(el('span','Noise'));
  const slider=el('input');
  slider.type='range';
  slider.min='0';
  slider.max='100';
  slider.value='60';
  slider.disabled=true;
  slider.setAttribute('aria-label','Noise intensity');
  const output=el('output');
  output.value=slider.value+'%';
  let frame;
  function update() {
    const value=Number(slider.value);
    output.value=value+'%';
    slider.setAttribute('aria-valuetext',output.value);
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      try {
        const size=renderNoise(canvas,image,value/100);
        current.textContent=RecordArchive.dimensions(size);
        canvas.hidden=false;
        image.hidden=true;
      } catch {
        output.value='Noise preview unavailable';
        slider.disabled=true;
      }
    });
  }
  slider.addEventListener('input',update);
  image.decode().then(()=>{slider.disabled=false;update()}).catch(()=>{output.value='Image unavailable'});
  controls.append(slider,output);
  figure.append(image,canvas,controls);
  return figure;
}

function renderImagePanel(p,word,category,selected,allowed,noise=false){body.replaceChildren();const currentDimensions=el('strong');body.append(noise?noiseComparison(p,currentDimensions):imageComparison(p),el('p',RecordArchive.code(p,window.ArchivePhotoContext.photos.length)),el('h2',p.title));if(p.description){const description=el('p',p.description);description.className='photo-description';body.append(description)}window.appendImportAnalysis(body,p.analysis);body.append(el('h3','PIXEL HISTORY'));const pair=el('div');pair.className='pixel-comparison';const pixels=RecordArchive.pixelState(p);for(const [label,state]of [['Initial',pixels.initial],['Current',pixels.current]]){const cell=el('div');const value=label==='Current'&&noise?currentDimensions:el('strong');value.textContent=label==='Current'&&noise?'—':RecordArchive.dimensions(state);cell.append(el('p',label),value);pair.append(cell)}body.append(pair);const same=pixels.initial?.width===pixels.current?.width&&pixels.initial?.height===pixels.current?.height;if(!noise)body.append(el('p',same?'No change in measured pixel dimensions.':'Measured dimensions changed after image replacement.'));body.append(el('h3','KEYWORDS'));const terms=el('div');terms.className='image-info-keywords';for(const term of noise?['Noise']:[...new Set([word,...p.tagsEn])].filter(term=>allowed.has(term)))terms.append(el('span',term));body.append(terms.children.length?terms:el('p','No archive keywords on this node.'));if(category&&!/original image state/i.test(category)&&!noise)body.append(el('p',category));if(selected?._pathRecord){const r=selected._pathRecord;body.append(el('h3','SELECTED RELATIONSHIP'),el('p',r.relation==='semantic'?'Dashed · cross-image semantic link':'Solid · same-source evolution'));if(r.note)body.append(el('p',r.note));if(r.actor&&r.at)body.append(el('p',r.actor+' · '+RecordArchive.date(r.at)))}body.append(el('h3','ACTIVITY'));if(noise)body.append(el('p','Fine grain builds in selected areas as the slider moves. The processed preview is resampled to smaller pixel dimensions.' ));const events=RecordArchive.history(p.id);if(events.length){const last=el('p','Last modified '+RecordArchive.date(events.at(-1).at));last.className='modified-at';body.append(last);const list=el('ol');list.className='activity-list';for(const event of events.slice(-12).reverse()){const item=el('li',event.actor+' · '+event.action);item.append(el('p',event.detail),el('time',RecordArchive.date(event.at)));list.append(item)}body.append(list)}else if(!noise)body.append(el('p','No recorded changes in this browser. Earlier editing history is unknown.'));const record=el('a','Open editable image record');record.href='images.html#'+p.id;body.append(record)}

graph.addEventListener('focusin',e=>{if(e.target===preview){clearTimeout(hideTimer);return}const node=e.target.closest('.node');if(node)begin(node)});graph.addEventListener('focusout',e=>{if(activeNode&&!activeNode.contains(e.relatedTarget))deferHide()});graph.addEventListener('keydown',e=>{if(e.key==='Escape'){dismiss();return}if(e.key==='ArrowUp'&&preview.isConnected&&activeNode?.contains(e.target)){e.preventDefault();preview.focus()}});
function addAccessibility(){for(const node of graph.querySelectorAll('.node')){if(node.hasAttribute('tabindex'))continue;node.tabIndex=0;node.setAttribute('role','button');node.setAttribute('aria-label',(node.querySelector('.node-label h2')?.textContent||'Source Image')+'. Hover or focus to preview the source image; press Arrow Up to focus the image.')}}new MutationObserver(addAccessibility).observe(graph,{childList:true,subtree:true});addAccessibility();window.addEventListener('blur',dismiss);

window.addEventListener('archive-path-start',dismiss);

document.addEventListener('click', async event=>{
  if(!event.target.closest('[data-context-compare]'))return;
  const p=await sourceReady;
  if(!p?.src||panel.open)return;
  renderImagePanel(p,'Context Migration','',null,await keywordBank);
  dismiss();
  panel.showModal();
});

sourceReady.then(p=>{if(p?.id===noisePhotoId&&p.src) document.body.dataset.noisePreview='available'});
document.addEventListener('click',async event=>{
  if(!event.target.closest('[data-noise-compare]'))return;
  const p=await sourceReady;
  if(!p?.src||p.id!==noisePhotoId||panel.open)return;
  renderImagePanel(p,'Noise','',null,await keywordBank,true);
  dismiss();
  panel.showModal();
});
