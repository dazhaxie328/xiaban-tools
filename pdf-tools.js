// PDF 工具：pdf-lib 处理，pdf.js 渲染。全部本地。
async function needPdfLib(outEl){ if(typeof PDFLib==='undefined'){outEl.textContent='PDF 库还没加载完（需要联网加载 CDN），请稍等或刷新。'; return false;} return true; }
function pagesSpec(spec, total){
  const set=new Set();
  spec.split(',').forEach(p=>{p=p.trim(); if(!p)return;
    if(p.includes('-')){const [a,b]=p.split('-').map(Number); for(let i=a;i<=b;i++) if(i>=1&&i<=total) set.add(i-1);}
    else {const n=Number(p); if(n>=1&&n<=total) set.add(n-1);} });
  return [...set].sort((a,b)=>a-b);
}

RENDERERS['pdf-merge']=body=>{
  body.innerHTML=fileInput('application/pdf',true)+`<button class="btn" id="go">合并并下载</button>`+out();
  body.querySelector('#go').onclick=async()=>{
    const o=body.querySelector('#out'); if(!await needPdfLib(o))return;
    const files=body.querySelector('#f').files; if(files.length<2){o.textContent='请至少选 2 个 PDF。';return;}
    o.textContent='处理中…';
    try{ const merged=await PDFLib.PDFDocument.create();
      for(const f of files){const src=await PDFLib.PDFDocument.load(await f.arrayBuffer()); const pages=await merged.copyPages(src,src.getPageIndices()); pages.forEach(p=>merged.addPage(p));}
      const bytes=await merged.save(); download(new Blob([bytes],{type:'application/pdf'}),'合并.pdf'); o.textContent=`完成：共 ${merged.getPageCount()} 页。`;
    }catch(e){o.textContent='出错：'+e.message;}
  };
};

RENDERERS['pdf-split']=body=>{
  body.innerHTML=fileInput('application/pdf')+`
   <label>模式</label><select id="mode"><option value="extract">提取指定页，合成一个 PDF</option><option value="each">每一页拆成单独 PDF（打包 zip）</option></select>
   <label>页码（提取模式用，如 1-3,5）</label><input type="text" id="spec" value="1">
   <button class="btn" id="go">开始拆分</button>`+out();
  body.querySelector('#go').onclick=async()=>{
    const o=body.querySelector('#out'); if(!await needPdfLib(o))return;
    const f=body.querySelector('#f').files[0]; if(!f){o.textContent='先选一个 PDF。';return;}
    o.textContent='处理中…';
    try{ const src=await PDFLib.PDFDocument.load(await f.arrayBuffer()); const total=src.getPageCount();
      if(body.querySelector('#mode').value==='extract'){
        const idx=pagesSpec(body.querySelector('#spec').value,total); if(!idx.length){o.textContent='页码不对。';return;}
        const doc=await PDFLib.PDFDocument.create(); (await doc.copyPages(src,idx)).forEach(p=>doc.addPage(p));
        download(new Blob([await doc.save()],{type:'application/pdf'}),'提取页.pdf'); o.textContent=`完成：提取了 ${idx.length} 页。`;
      }else{
        const zip=new JSZip();
        for(let i=0;i<total;i++){const doc=await PDFLib.PDFDocument.create(); const [p]=await doc.copyPages(src,[i]); doc.addPage(p); zip.file(`第${i+1}页.pdf`,await doc.save());}
        download(await zip.generateAsync({type:'blob'}),'拆分.zip'); o.textContent=`完成：共拆出 ${total} 个 PDF，已打包。`;
      }
    }catch(e){o.textContent='出错：'+e.message;}
  };
};

RENDERERS['pdf-compress']=body=>{
  body.innerHTML=fileInput('application/pdf')+`<button class="btn" id="go">压缩并下载</button>`+out('说明：本地压缩用对象流重写结构，能去掉冗余数据；扫描版 PDF 效果有限。');
  body.querySelector('#go').onclick=async()=>{
    const o=body.querySelector('#out'); if(!await needPdfLib(o))return;
    const f=body.querySelector('#f').files[0]; if(!f){o.textContent='先选一个 PDF。';return;}
    try{ const doc=await PDFLib.PDFDocument.load(await f.arrayBuffer(),{ignoreEncryption:true});
      const bytes=await doc.save({useObjectStreams:true});
      download(new Blob([bytes],{type:'application/pdf'}),'压缩.pdf');
      o.textContent=`原大小 ${(f.size/1024).toFixed(1)} KB → 新大小 ${(bytes.length/1024).toFixed(1)} KB`;
    }catch(e){o.textContent='出错：'+e.message;}
  };
};

RENDERERS['pdf-to-image']=body=>{
  body.innerHTML=fileInput('application/pdf')+`<label>清晰度（倍数）</label><select id="scale"><option value="1.5">普通</option><option value="2.5">高清</option></select><button class="btn" id="go">转图片并打包下载</button>`+out();
  body.querySelector('#go').onclick=async()=>{
    const o=body.querySelector('#out');
    if(typeof pdfjsLib==='undefined'){o.textContent='PDF 渲染库还没加载完，请稍等或刷新。';return;}
    const f=body.querySelector('#f').files[0]; if(!f){o.textContent='先选一个 PDF。';return;}
    o.textContent='处理中…';
    try{ pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise; const zip=new JSZip(); const scale=Number(body.querySelector('#scale').value);
      for(let i=1;i<=pdf.numPages;i++){const page=await pdf.getPage(i); const vp=page.getViewport({scale}); const c=document.createElement('canvas'); c.width=vp.width;c.height=vp.height; await page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise; zip.file(`第${i}页.png`,await new Promise(r=>c.toBlob(r,'image/png')));}
      download(await zip.generateAsync({type:'blob'}),'PDF图片.zip'); o.textContent=`完成：共 ${pdf.numPages} 页。`;
    }catch(e){o.textContent='出错：'+e.message;}
  };
};

RENDERERS['image-to-pdf']=body=>{
  body.innerHTML=fileInput('image/*',true)+`<button class="btn" id="go">合成 PDF</button>`+out();
  body.querySelector('#go').onclick=async()=>{
    const o=body.querySelector('#out'); if(!await needPdfLib(o))return;
    const files=body.querySelector('#f').files; if(!files.length){o.textContent='先选图片。';return;}
    o.textContent='处理中…';
    try{ const doc=await PDFLib.PDFDocument.create();
      for(const f of files){const buf=await f.arrayBuffer(); let img;
        try{img=await doc.embedPng(buf);}catch(_){ try{img=await doc.embedJpg(buf);}catch(__){ // webp 等先经 canvas 转 png
          const bmp=await createImageBitmap(f); const c=document.createElement('canvas'); c.width=bmp.width;c.height=bmp.height; c.getContext('2d').drawImage(bmp,0,0); const png=await new Promise(r=>c.toBlob(r,'image/png')); img=await doc.embedPng(await png.arrayBuffer()); } }
        const page=doc.addPage([img.width,img.height]); page.drawImage(img,{x:0,y:0,width:img.width,height:img.height});}
      download(new Blob([await doc.save()],{type:'application/pdf'}),'图片合成.pdf'); o.textContent=`完成：共 ${files.length} 张图片。`;
    }catch(e){o.textContent='出错：'+e.message;}
  };
};

RENDERERS['pdf-watermark']=body=>{
  body.innerHTML=fileInput('application/pdf')+`<label>水印文字</label><input type="text" id="txt" value="仅供内部使用"><label>透明度（0.05 到 0.6）</label><input type="number" id="op" value="0.25" step="0.05" min="0.05" max="0.6"><button class="btn" id="go">加水印并下载</button>`+out();
  body.querySelector('#go').onclick=async()=>{
    const o=body.querySelector('#out'); if(!await needPdfLib(o))return;
    const f=body.querySelector('#f').files[0]; if(!f){o.textContent='先选一个 PDF。';return;}
    const txt=body.querySelector('#txt').value||'水印'; const op=Math.min(.6,Math.max(.05,Number(body.querySelector('#op').value)||.25));
    o.textContent='处理中…';
    try{ // 用 canvas 画文字成透明 PNG，中文也能画，再贴到每页
      const c=document.createElement('canvas'); c.width=600;c.height=200; const x=c.getContext('2d');
      x.font='bold 64px sans-serif'; x.fillStyle=`rgba(120,120,120,${op})`; x.textAlign='center'; x.translate(300,100); x.rotate(-0.35); x.fillText(txt,0,0);
      const pngBlob=await new Promise(r=>c.toBlob(r,'image/png'));
      const doc=await PDFLib.PDFDocument.load(await f.arrayBuffer()); const img=await doc.embedPng(await pngBlob.arrayBuffer());
      doc.getPages().forEach(p=>{const {width,height}=p.getSize(); p.drawImage(img,{x:width/2-300,y:height/2-100,width:600,height:200,rotate:PDFLib.degrees(0)});});
      download(new Blob([await doc.save()],{type:'application/pdf'}),'加水印.pdf'); o.textContent='完成。';
    }catch(e){o.textContent='出错：'+e.message;}
  };
};
