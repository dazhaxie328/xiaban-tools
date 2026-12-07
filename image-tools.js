// 图片工具：Canvas 原生处理，全部本地
function loadImg(file){return new Promise((res,rej)=>{const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=URL.createObjectURL(file);});}
function canvasOf(img,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);return c;}
function showCanvas(body,canvas){const old=body.querySelector('img.preview'); if(old)old.remove(); const im=document.createElement('img'); im.className='preview'; im.src=canvas.toDataURL('image/png'); body.querySelector('.tool-body,#toolBody').appendChild(im); return im;}
function dlCanvas(body,canvas,type,name){canvas.toBlob(b=>{download(b,name); const o=body.querySelector('#out'); if(o)o.textContent=`完成，新文件 ${(b.size/1024).toFixed(1)} KB，已开始下载。`;},type||'image/jpeg',0.92);}

RENDERERS['img-compress']=body=>{
  body.innerHTML=fileInput('image/*')+`<label>质量（10 到 95，越低越小）</label><input type="number" id="q" value="70" min="10" max="95"><button class="btn" id="go">压缩并下载</button>`+out();
  body.querySelector('#go').onclick=async()=>{const o=body.querySelector('#out'); const f=body.querySelector('#f').files[0]; if(!f){o.textContent='先选图片。';return;}
    const img=await loadImg(f); const c=canvasOf(img,img.naturalWidth,img.naturalHeight);
    c.toBlob(b=>{o.textContent=`原大小 ${(f.size/1024).toFixed(1)} KB → 新大小 ${(b.size/1024).toFixed(1)} KB`; download(b,'压缩图.jpg');},'image/jpeg',Number(body.querySelector('#q').value)/100);};
};

RENDERERS['img-resize']=body=>{
  body.innerHTML=fileInput('image/*')+`<div class="row"><div><label>新宽度（像素，留空按高度算）</label><input type="number" id="w"></div><div><label>新高度（像素，留空按宽度算）</label><input type="number" id="h"></div></div><button class="btn" id="go">改尺寸并下载</button>`+out();
  body.querySelector('#go').onclick=async()=>{const o=body.querySelector('#out'); const f=body.querySelector('#f').files[0]; if(!f){o.textContent='先选图片。';return;}
    const img=await loadImg(f); let w=Number(body.querySelector('#w').value),h=Number(body.querySelector('#h').value);
    if(!w&&!h){o.textContent='宽度高度至少填一个。';return;} if(!w)w=Math.round(img.naturalWidth*h/img.naturalHeight); if(!h)h=Math.round(img.naturalHeight*w/img.naturalWidth);
    const c=canvasOf(img,w,h); showCanvas(body,c); dlCanvas(body,c,'image/png','改尺寸.png');};
};

RENDERERS['img-convert']=body=>{
  body.innerHTML=fileInput('image/*')+`<label>转成</label><select id="fmt"><option value="image/png">PNG</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select><button class="btn" id="go">转换并下载</button>`+out();
  body.querySelector('#go').onclick=async()=>{const o=body.querySelector('#out'); const f=body.querySelector('#f').files[0]; if(!f){o.textContent='先选图片。';return;}
    const img=await loadImg(f); const c=canvasOf(img,img.naturalWidth,img.naturalHeight); const fmt=body.querySelector('#fmt').value; const ext=fmt.split('/')[1].replace('jpeg','jpg');
    c.toBlob(b=>{download(b,'转换图.'+ext); o.textContent='完成。注意：转 JPG 时透明背景会变白。';},fmt,0.92);};
};

RENDERERS['img-idphoto']=body=>{
  body.innerHTML=fileInput('image/*')+`<label>新底色</label><select id="color"><option value="255,255,255">白底</option><option value="255,0,0">红底</option><option value="67,142,219">蓝底</option></select><label>容差（10 到 120，背景识别不准时调大）</label><input type="number" id="tol" value="45" min="10" max="120"><button class="btn" id="go">换底色</button>`+out('原理：取照片四角颜色当原背景色，把接近它的像素换成新底色。只适合纯色背景的证件照，复杂背景效果不好。');
  body.querySelector('#go').onclick=async()=>{const o=body.querySelector('#out'); const f=body.querySelector('#f').files[0]; if(!f){o.textContent='先选照片。';return;}
    const img=await loadImg(f); const c=canvasOf(img,img.naturalWidth,img.naturalHeight); const ctx=c.getContext('2d');
    const d=ctx.getImageData(0,0,c.width,c.height); const px=d.data; const tol=Number(body.querySelector('#tol').value);
    const bg=[px[0],px[1],px[2]]; const nc=body.querySelector('#color').value.split(',').map(Number);
    for(let i=0;i<px.length;i+=4){const dist=Math.abs(px[i]-bg[0])+Math.abs(px[i+1]-bg[1])+Math.abs(px[i+2]-bg[2]); if(dist<tol*3){px[i]=nc[0];px[i+1]=nc[1];px[i+2]=nc[2];}}
    ctx.putImageData(d,0,0); showCanvas(body,c); dlCanvas(body,c,'image/png','证件照.png');};
};

RENDERERS['img-crop']=body=>{
  body.innerHTML=fileInput('image/*')+`<div class="row"><div><label>左裁 %</label><input type="number" id="l" value="0" min="0" max="45"></div><div><label>上裁 %</label><input type="number" id="t" value="0" min="0" max="45"></div><div><label>右裁 %</label><input type="number" id="r" value="0" min="0" max="45"></div><div><label>下裁 %</label><input type="number" id="b" value="0" min="0" max="45"></div></div><button class="btn" id="go">裁剪并下载</button>`+out();
  body.querySelector('#go').onclick=async()=>{const o=body.querySelector('#out'); const f=body.querySelector('#f').files[0]; if(!f){o.textContent='先选图片。';return;}
    const img=await loadImg(f); const W=img.naturalWidth,H=img.naturalHeight;
    const l=W*Number(body.querySelector('#l').value)/100, t=H*Number(body.querySelector('#t').value)/100, r=W*Number(body.querySelector('#r').value)/100, b=H*Number(body.querySelector('#b').value)/100;
    const w=W-l-r, h=H-t-b; if(w<=0||h<=0){o.textContent='裁太多了，数值调小点。';return;}
    const c=document.createElement('canvas'); c.width=w;c.height=h; c.getContext('2d').drawImage(img,l,t,w,h,0,0,w,h);
    showCanvas(body,c); dlCanvas(body,c,'image/png','裁剪图.png');};
};

RENDERERS['img-watermark']=body=>{
  body.innerHTML=fileInput('image/*')+`<label>水印文字</label><input type="text" id="txt" value="版权所有"><div class="row"><div><label>透明度（0.05 到 0.8）</label><input type="number" id="op" value="0.4" step="0.05"></div><div><label>位置</label><select id="pos"><option value="br">右下角</option><option value="center">正中间</option><option value="tile">满屏平铺</option></select></div></div><button class="btn" id="go">加水印</button>`+out();
  body.querySelector('#go').onclick=async()=>{const o=body.querySelector('#out'); const f=body.querySelector('#f').files[0]; if(!f){o.textContent='先选图片。';return;}
    const img=await loadImg(f); const c=canvasOf(img,img.naturalWidth,img.naturalHeight); const ctx=c.getContext('2d');
    const txt=body.querySelector('#txt').value||'水印'; const op=Number(body.querySelector('#op').value)||.4; const pos=body.querySelector('#pos').value;
    const fs=Math.max(16,Math.round(c.width/18)); ctx.font=`bold ${fs}px sans-serif`; ctx.fillStyle=`rgba(255,255,255,${op})`; ctx.strokeStyle=`rgba(0,0,0,${op*0.7})`;
    const draw=(x,y)=>{ctx.strokeText(txt,x,y);ctx.fillText(txt,x,y);};
    if(pos==='br') draw(c.width-ctx.measureText(txt).width-fs, c.height-fs);
    else if(pos==='center') draw((c.width-ctx.measureText(txt).width)/2, c.height/2);
    else {ctx.save();ctx.rotate(-0.3); for(let y=0;y<c.height*1.4;y+=fs*5) for(let x=-100;x<c.width;x+=fs*9) draw(x,y); ctx.restore();}
    showCanvas(body,c); dlCanvas(body,c,'image/png','水印图.png');};
};

RENDERERS['qr-gen']=body=>{
  body.innerHTML=`<label>文字或网址</label><input type="text" id="txt" placeholder="https://example.com"><button class="btn" id="go">生成二维码</button><div id="qr" style="margin-top:16px"></div><button class="btn secondary" id="dl">下载二维码图片</button>`+out();
  body.querySelector('#go').onclick=()=>{const o=body.querySelector('#out'); const v=body.querySelector('#txt').value.trim(); if(!v){o.textContent='先输入内容。';return;}
    const box=body.querySelector('#qr'); box.innerHTML=''; new QRCode(box,{text:v,width:256,height:256}); o.textContent='已生成，手机扫一下试试。';};
  body.querySelector('#dl').onclick=()=>{const img=body.querySelector('#qr img')||body.querySelector('#qr canvas'); if(!img){body.querySelector('#out').textContent='先生成二维码。';return;}
    const a=document.createElement('a'); a.href=img.tagName==='IMG'?img.src:img.toDataURL('image/png'); a.download='二维码.png'; a.click();};
};
