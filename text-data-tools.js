// 文本、开发、数据、生活工具
RENDERERS['json-format']=body=>{
  body.innerHTML=`<label>输入 JSON</label><textarea id="in"></textarea><div><button class="btn" id="fmt">格式化</button><button class="btn secondary" id="min">压缩成一行</button><button class="btn secondary" id="copy">复制结果</button></div>`+out();
  const run=(min)=>{const o=body.querySelector('#out'); try{const obj=JSON.parse(body.querySelector('#in').value); o.textContent=min?JSON.stringify(obj):JSON.stringify(obj,null,2); o.dataset.val=o.textContent;}catch(e){o.textContent='JSON 有错：'+e.message;}};
  body.querySelector('#fmt').onclick=()=>run(false); body.querySelector('#min').onclick=()=>run(true);
  body.querySelector('#copy').onclick=()=>{const o=body.querySelector('#out'); if(o.dataset.val)navigator.clipboard.writeText(o.dataset.val);};
};
RENDERERS['regex-test']=body=>{
  body.innerHTML=`<label>正则表达式（不用写 / /）</label><input type="text" id="re" placeholder="\\d+"><label>选项</label><select id="flags"><option value="g">g 全局</option><option value="gi">gi 全局+忽略大小写</option><option value="">无</option></select><label>待测试文本</label><textarea id="txt"></textarea><button class="btn" id="go">测试</button>`+out();
  body.querySelector('#go').onclick=()=>{const o=body.querySelector('#out'); try{const re=new RegExp(body.querySelector('#re').value,body.querySelector('#flags').value||'g'); const txt=body.querySelector('#txt').value; const ms=[...txt.matchAll(re.global?re:new RegExp(re.source,re.flags+'g'))]; o.innerHTML=ms.length?`共匹配 ${ms.length} 处：<br>`+ms.map((m,i)=>`${i+1}. ${esc(m[0])}`).join('<br>'):'没有匹配到。';}catch(e){o.textContent='正则有错：'+e.message;}};
};
RENDERERS['base64']=body=>{
  body.innerHTML=`<label>输入文字</label><textarea id="in"></textarea><div><button class="btn" id="enc">编码</button><button class="btn secondary" id="dec">解码</button></div>`+out();
  body.querySelector('#enc').onclick=()=>{try{body.querySelector('#out').textContent=btoa(unescape(encodeURIComponent(body.querySelector('#in').value)));}catch(e){body.querySelector('#out').textContent='编码失败：'+e.message;}};
  body.querySelector('#dec').onclick=()=>{const o=body.querySelector('#out'); try{o.textContent=decodeURIComponent(escape(atob(body.querySelector('#in').value.trim())));}catch(e){o.textContent='解码失败：不是有效的 Base64。';}};
};
RENDERERS['timestamp']=body=>{
  const now=Math.floor(Date.now()/1000);
  body.innerHTML=`<p>现在的时间戳：<b>${now}</b> 秒 / <b>${Date.now()}</b> 毫秒</p><label>时间戳（秒或毫秒都行）</label><input type="text" id="ts" value="${now}"><button class="btn" id="toDate">转日期</button><label>日期时间</label><input type="text" id="dt" value="${new Date().toLocaleString('zh-CN',{hour12:false})}"><button class="btn secondary" id="toTs">转时间戳</button>`+out();
  body.querySelector('#toDate').onclick=()=>{let v=Number(body.querySelector('#ts').value); if(!v){return;} if(v<1e12)v*=1000; body.querySelector('#out').textContent=new Date(v).toLocaleString('zh-CN',{hour12:false});};
  body.querySelector('#toTs').onclick=()=>{const d=new Date(body.querySelector('#dt').value.replace(/-/g,'/')); body.querySelector('#out').textContent=isNaN(d)?'日期格式不对，示例：2026-12-07 19:30:00':`秒：${Math.floor(d.getTime()/1000)}，毫秒：${d.getTime()}`;};
};
RENDERERS['word-count']=body=>{
  body.innerHTML=`<label>输入或粘贴文本</label><textarea id="in"></textarea><button class="btn" id="go">统计</button>`+out();
  body.querySelector('#go').onclick=()=>{const v=body.querySelector('#in').value; const cn=(v.match(/[\u4e00-\u9fff]/g)||[]).length; const en=(v.match(/[a-zA-Z]+/g)||[]).length; const num=(v.match(/\d+/g)||[]).length;
    body.querySelector('#out').innerHTML=`总字符 ${v.length}（不含空格 ${v.replace(/\s/g,'').length}）<br>汉字 ${cn} 个，英文单词 ${en} 个，数字组 ${num} 个<br>行数 ${v?v.split(/\n/).length:0}，段落 ${v?v.split(/\n\s*\n/).filter(Boolean).length:0}`;};
};
RENDERERS['text-dedupe']=body=>{
  body.innerHTML=`<label>输入文本（一行一条）</label><textarea id="in"></textarea><label><input type="checkbox" id="empty" checked> 去空行</label> <label><input type="checkbox" id="sort"> 排序</label><br><button class="btn" id="go">去重</button>`+out();
  body.querySelector('#go').onclick=()=>{let lines=body.querySelector('#in').value.split(/\n/); if(body.querySelector('#empty').checked)lines=lines.filter(l=>l.trim()!==''); const before=lines.length; lines=[...new Set(lines)]; if(body.querySelector('#sort').checked)lines.sort(); body.querySelector('#out').textContent=`原 ${before} 行 → 去重后 ${lines.length} 行：\n`+lines.join('\n');};
};
// 数据
function parseCSV(text){
  const rows=[]; let row=[],cur='',q=false;
  for(let i=0;i<text.length;i++){const ch=text[i];
    if(q){ if(ch==='"'){ if(text[i+1]==='"'){cur+='"';i++;} else q=false; } else cur+=ch; }
    else if(ch==='"') q=true; else if(ch===','){row.push(cur);cur='';} else if(ch==='\n'){row.push(cur);rows.push(row);row=[];cur='';} else if(ch!=='\r') cur+=ch;}
  if(cur!==''||row.length){row.push(cur);rows.push(row);} return rows.filter(r=>r.length&&!(r.length===1&&r[0]===''));
}
RENDERERS['csv-to-json']=body=>{
  body.innerHTML=fileInput('.csv,text/csv')+`<label>或直接粘贴 CSV</label><textarea id="in"></textarea><button class="btn" id="go">转 JSON</button>`+out();
  body.querySelector('#go').onclick=async()=>{const o=body.querySelector('#out'); let text=body.querySelector('#in').value; const f=body.querySelector('#f').files[0]; if(f)text=await f.text(); if(!text.trim()){o.textContent='先选文件或粘贴 CSV。';return;}
    const rows=parseCSV(text); const head=rows[0]; const arr=rows.slice(1).map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]??''])));
    o.textContent=JSON.stringify(arr,null,2); const dl=document.createElement('button'); dl.className='btn secondary'; dl.textContent='下载 JSON 文件'; dl.onclick=()=>download(new Blob([JSON.stringify(arr,null,2)],{type:'application/json'}),'转换.json'); body.appendChild(dl);};
};
RENDERERS['excel-to-csv']=body=>{
  body.innerHTML=fileInput('.xlsx,.xls')+`<button class="btn" id="go">转 CSV 并下载</button>`+out();
  body.querySelector('#go').onclick=async()=>{const o=body.querySelector('#out'); if(typeof XLSX==='undefined'){o.textContent='表格库还没加载完，请稍等或刷新。';return;} const f=body.querySelector('#f').files[0]; if(!f){o.textContent='先选 Excel 文件。';return;}
    try{const wb=XLSX.read(await f.arrayBuffer()); const ws=wb.Sheets[wb.SheetNames[0]]; const csv=XLSX.utils.sheet_to_csv(ws); download(new Blob(['\ufeff'+csv],{type:'text/csv'}),'转换.csv'); o.textContent=`完成，工作表：${wb.SheetNames[0]}，预览：\n`+csv.slice(0,800);}catch(e){o.textContent='出错：'+e.message;}};
};
RENDERERS['password-gen']=body=>{
  body.innerHTML=`<div class="row"><div><label>长度</label><input type="number" id="len" value="16" min="6" max="64"></div><div><label>生成几个</label><input type="number" id="cnt" value="5" min="1" max="20"></div></div>
  <label><input type="checkbox" id="lower" checked> 小写</label> <label><input type="checkbox" id="upper" checked> 大写</label> <label><input type="checkbox" id="digit" checked> 数字</label> <label><input type="checkbox" id="sym" checked> 符号</label><br><button class="btn" id="go">生成密码</button>`+out('密码只在这台设备上用安全随机数生成，不经过任何服务器。生成后请存进密码管理器。');
  body.querySelector('#go').onclick=()=>{let pool=''; if(body.querySelector('#lower').checked)pool+='abcdefghjkmnpqrstuvwxyz'; if(body.querySelector('#upper').checked)pool+='ABCDEFGHJKMNPQRSTUVWXYZ'; if(body.querySelector('#digit').checked)pool+='23456789'; if(body.querySelector('#sym').checked)pool+='!@#$%^&*()-_=+';
    const o=body.querySelector('#out'); if(!pool){o.textContent='至少勾一种字符。';return;} const len=Number(body.querySelector('#len').value),cnt=Number(body.querySelector('#cnt').value); const rnd=new Uint32Array(len);
    const gen=()=>{crypto.getRandomValues(rnd); return [...rnd].map(n=>pool[n%pool.length]).join('');}; o.textContent=Array.from({length:cnt},gen).join('\n');};
};
RENDERERS['tax-calc']=body=>{
  body.innerHTML=`<div class="row"><div><label>月工资（税前，元）</label><input type="number" id="salary" value="15000"></div><div><label>每月社保+公积金个人部分（元）</label><input type="number" id="shebao" value="1500"></div><div><label>每月专项附加扣除（元，如房租、子女教育）</label><input type="number" id="extra" value="1500"></div></div><button class="btn" id="go">计算</button>`+out('口径：累计预扣法估算，假设全年收入稳定。起征点每月 5000 元。结果仅供估算，实际以工资条和个税 App 为准。');
  body.querySelector('#go').onclick=()=>{const s=Number(body.querySelector('#salary').value)||0, sb=Number(body.querySelector('#shebao').value)||0, ex=Number(body.querySelector('#extra').value)||0;
    const annual=Math.max(0,(s-5000-sb-ex))*12; const brackets=[[36000,.03,0],[144000,.10,2520],[300000,.20,16920],[420000,.25,31920],[660000,.30,52920],[960000,.35,85920],[Infinity,.45,181920]];
    const b=brackets.find(x=>annual<=x[0]); const taxYear=annual*b[1]-b[2]; const taxMonth=taxYear/12; const net=s-sb-taxMonth;
    body.querySelector('#out').innerHTML=`全年应纳税所得额约 ${annual.toFixed(0)} 元，适用税率 ${(b[1]*100).toFixed(0)}%<br>估算每月个税约 <b>${taxMonth.toFixed(2)} 元</b><br>估算每月到手约 <b>${net.toFixed(2)} 元</b>（已扣社保公积金 ${sb} 元）`;};
};
RENDERERS['commission-calc']=body=>{
  body.innerHTML=`<div class="row"><div><label>销售额（元）</label><input type="number" id="sales" value="100000"></div><div><label>提成比例 %</label><input type="number" id="rate" value="5" step="0.1"></div><div><label>底薪（元，可留空）</label><input type="number" id="base" value="5000"></div><div><label>固定奖金（元，可留空）</label><input type="number" id="bonus" value="0"></div></div><button class="btn" id="go">计算</button>`+out();
  body.querySelector('#go').onclick=()=>{const sales=Number(body.querySelector('#sales').value)||0, rate=Number(body.querySelector('#rate').value)||0, base=Number(body.querySelector('#base').value)||0, bonus=Number(body.querySelector('#bonus').value)||0;
    const comm=sales*rate/100; body.querySelector('#out').innerHTML=`提成：<b>${comm.toFixed(2)} 元</b><br>总收入（底薪+提成+奖金）：<b>${(base+comm+bonus).toFixed(2)} 元</b>`;};
};
