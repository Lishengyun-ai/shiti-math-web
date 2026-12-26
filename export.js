import {zipSync,strToU8} from './lib/browser.js'
export function download(name,blob){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
export function word(title,questions,answers){
  const xml=s=>String(s).replace(/[\u0000-\u0008\u000b-\u001f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const p=(s,size=24,after=180)=>'<w:p><w:pPr><w:spacing w:after="'+after+'"/></w:pPr><w:r><w:rPr><w:sz w:val="'+size+'"/></w:rPr><w:t xml:space="preserve">'+xml(s)+'</w:t></w:r></w:p>'
  const body=p(title,36,320)+p(answers?'参考答案及解析':'姓名 ____________      日期 ____________',24,400)+questions.map((q,i)=>answers?p((i+1)+'. '+q.answer,26)+p(q.explain,22,360):p((i+1)+'. '+q.text,26,1000)).join('')
  const zip=zipSync({
    '[Content_Types].xml':strToU8('<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'),
    '_rels/.rels':strToU8('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'),
    'word/document.xml':strToU8('<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr></w:body></w:document>')
  })
  download(title+(answers?'答案':'试卷')+'.docx',new Blob([zip],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}))
}
