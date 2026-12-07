// 工具注册表 + 首页 + 路由 + 全局搜索 + 拖拽推荐
const TOOLS = [
 // PDF
 {id:'pdf-merge',cat:'PDF工具',name:'PDF 合并',desc:'把多个 PDF 按顺序合成一个',kw:'merge hebing 合并'},
 {id:'pdf-split',cat:'PDF工具',name:'PDF 拆分 / 提取页',desc:'提取指定页，或把每一页拆成单独 PDF',kw:'split chaifen 拆分 提取'},
 {id:'pdf-compress',cat:'PDF工具',name:'PDF 压缩',desc:'用对象流重写 PDF，减小体积（效果因文件而异）',kw:'compress yasuo 压缩 变小'},
 {id:'pdf-to-image',cat:'PDF工具',name:'PDF 转图片',desc:'把 PDF 每一页转成 PNG 图片，打包下载',kw:'to image tupian 转图片 png'},
 {id:'image-to-pdf',cat:'PDF工具',name:'图片转 PDF',desc:'把多张图片合成一个 PDF',kw:'image to pdf 图片转pdf'},
 {id:'pdf-watermark',cat:'PDF工具',name:'PDF 加水印',desc:'给 PDF 每页加上文字水印，支持中文',kw:'watermark shuiyin 水印'},
 // 图片
 {id:'img-compress',cat:'图片工具',name:'图片压缩',desc:'调质量压缩图片，显示压缩前后大小',kw:'compress yasuo 压缩'},
 {id:'img-resize',cat:'图片工具',name:'图片改尺寸',desc:'按宽度高度改图片尺寸，可保持比例',kw:'resize chicun 尺寸'},
 {id:'img-convert',cat:'图片工具',name:'图片格式转换',desc:'PNG / JPG / WebP 互转',kw:'convert geshi 格式 png jpg webp'},
 {id:'img-idphoto',cat:'图片工具',name:'证件照换底色',desc:'纯色背景证件照换红/蓝/白底（适合纯色背景照片）',kw:'id photo zhengjianzhao 证件照 底色 红底 蓝底'},
 {id:'img-crop',cat:'图片工具',name:'图片裁剪',desc:'按百分比裁掉四边，或裁中间区域',kw:'crop caijian 裁剪'},
 {id:'img-watermark',cat:'图片工具',name:'图片加水印',desc:'给图片加文字水印，可调透明度和位置',kw:'watermark shuiyin 水印'},
 {id:'qr-gen',cat:'图片工具',name:'二维码生成',desc:'输入文字或网址，生成二维码并下载',kw:'qr erweima 二维码'},
 // 文本开发
 {id:'json-format',cat:'文本与开发',name:'JSON 格式化',desc:'格式化、压缩、校验 JSON，报错指出位置',kw:'json geshi 格式化'},
 {id:'regex-test',cat:'文本与开发',name:'正则测试',desc:'测试正则表达式，高亮匹配结果',kw:'regex zhengze 正则'},
 {id:'base64',cat:'文本与开发',name:'Base64 编解码',desc:'文字的 Base64 编码和解码，支持中文',kw:'base64 bianma 编码 解码'},
 {id:'timestamp',cat:'文本与开发',name:'时间戳转换',desc:'时间戳和日期时间互转',kw:'timestamp shijianchuo 时间戳 日期'},
 {id:'word-count',cat:'文本与开发',name:'字数统计',desc:'统计字数、行数、中英文和数字个数',kw:'word count zishu 字数 统计'},
 {id:'text-dedupe',cat:'文本与开发',name:'文本去重',desc:'按行去重，可顺带去空行和排序',kw:'dedupe quchong 去重'},
 // 数据与生活
 {id:'csv-to-json',cat:'数据与生活',name:'CSV 转 JSON',desc:'把 CSV 表格转成 JSON 数组',kw:'csv json zhuanhuan 转换'},
 {id:'excel-to-csv',cat:'数据与生活',name:'Excel 转 CSV',desc:'把 Excel 第一个工作表转成 CSV',kw:'excel csv xlsx 转换'},
 {id:'password-gen',cat:'数据与生活',name:'随机密码生成',desc:'用浏览器安全随机数生成强密码',kw:'password mima 密码 随机'},
 {id:'tax-calc',cat:'数据与生活',name:'个税计算器',desc:'按现行累计预扣法估算每月个税（仅估算）',kw:'tax geshui 个税 工资 税'},
 {id:'commission-calc',cat:'数据与生活',name:'提成计算器',desc:'按销售额和提成比例算提成与总收入',kw:'commission ticheng 提成 销售'},
];
const byId = id => TOOLS.find(t=>t.id===id);
function download(blob, name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function fileInput(accept, multiple){return `<label>选择文件</label><input type="file" id="f" accept="${accept}" ${multiple?'multiple':''}>`;}
function out(html){return `<div class="out" id="out">${html||''}</div>`;}

// 首页渲染
function renderHome(){
  const cats=[...new Set(TOOLS.map(t=>t.cat))];
  document.getElementById('toolSections').innerHTML = cats.map(c=>
    `<section class="cat"><h2>${c}</h2><div class="grid">${TOOLS.filter(t=>t.cat===c).map(t=>
      `<a class="card" href="#/${t.id}"><b>${t.name}</b><span>${t.desc}</span></a>`).join('')}</div></section>`).join('');
}
// 搜索
function doSearch(q){
  q=q.trim().toLowerCase(); const box=document.getElementById('searchResults');
  if(!q){box.hidden=true;return;}
  const hits=TOOLS.filter(t=>(t.name+t.desc+t.kw).toLowerCase().includes(q));
  box.innerHTML = hits.length? hits.map(t=>`<a href="#/${t.id}"><b>${t.name}</b>：${t.desc}</a>`).join('') : '<a>没找到，换个词试试</a>';
  box.hidden=false;
}
document.getElementById('searchInput').addEventListener('input',e=>doSearch(e.target.value));
document.getElementById('searchResults').addEventListener('click',()=>{document.getElementById('searchResults').hidden=true;});
document.getElementById('globalSearchBtn').addEventListener('click',()=>{location.hash='#/';document.getElementById('searchInput').focus();});
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();location.hash='#/';window.scrollTo(0,0);document.getElementById('searchInput').focus();}
});
// 拖拽推荐
function recommend(file){
  const ext=(file.name.split('.').pop()||'').toLowerCase(); const type=file.type; let ids=[];
  if(type==='application/pdf'||ext==='pdf') ids=['pdf-merge','pdf-split','pdf-compress','pdf-to-image','pdf-watermark'];
  else if(type.startsWith('image/')) ids=['img-compress','img-resize','img-convert','img-idphoto','img-crop','img-watermark','image-to-pdf'];
  else if(ext==='csv') ids=['csv-to-json'];
  else if(ext==='xlsx'||ext==='xls') ids=['excel-to-csv'];
  else if(ext==='json') ids=['json-format'];
  else if(ext==='txt') ids=['word-count','text-dedupe'];
  const box=document.getElementById('recommend');
  if(!ids.length){box.hidden=false;box.innerHTML=`<b>${esc(file.name)}</b>：这个文件类型暂时没有对口工具。`;return;}
  box.hidden=false;
  box.innerHTML=`<b>${esc(file.name)}</b> 可以用这些工具：<br>`+ids.map(id=>`<a href="#/${id}">${byId(id).name}</a>`).join('');
}
const dz=document.getElementById('dropZone');
dz.addEventListener('click',()=>{const i=document.createElement('input');i.type='file';i.onchange=()=>i.files[0]&&recommend(i.files[0]);i.click();});
['dragover','dragenter'].forEach(ev=>document.addEventListener(ev,e=>{e.preventDefault();document.getElementById('dropOverlay').classList.add('on');}));
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)document.getElementById('dropOverlay').classList.remove('on');});
document.addEventListener('drop',e=>{e.preventDefault();document.getElementById('dropOverlay').classList.remove('on');const f=e.dataTransfer.files[0];if(f){location.hash='#/';recommend(f);}});

// 路由
const RENDERERS={}; // 各工具文件注册 RENDERERS[id]=fn(bodyEl)
function route(){
  const id=(location.hash.replace('#/','')||'');
  const home=document.getElementById('homeView'), tv=document.getElementById('toolView');
  if(!id||!byId(id)){home.hidden=false;tv.hidden=true;return;}
  home.hidden=true;tv.hidden=false;
  const t=byId(id);
  document.getElementById('toolTitle').textContent=t.name;
  document.getElementById('toolDesc').textContent=t.desc;
  const body=document.getElementById('toolBody'); body.innerHTML='';
  if(RENDERERS[id]) RENDERERS[id](body); else body.innerHTML='<p>工具加载失败，请刷新重试。</p>';
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
renderHome(); route();
