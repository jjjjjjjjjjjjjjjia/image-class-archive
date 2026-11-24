(()=>{
 const viewer=document.querySelector('#photo-viewer'),info=viewer.querySelector('.detail-info'),bar=viewer.querySelector('.detail-bar'),controls=viewer.querySelector('.image-controls');let frame;
 function fit(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{if(!viewer.open)return;if(innerWidth<=650){viewer.style.removeProperty('--viewer-image-height');return}const available=Math.floor(innerHeight*.94)-bar.getBoundingClientRect().height-info.getBoundingClientRect().height-controls.getBoundingClientRect().height-4;viewer.style.setProperty('--viewer-image-height',Math.max(160,Math.min(innerHeight*.72,available))+'px')})}
 new ResizeObserver(fit).observe(info);new MutationObserver(()=>{if(viewer.open){viewer.scrollTop=0;fit()}}).observe(viewer,{attributes:true,attributeFilter:['open']});window.addEventListener('resize',fit);
})();
