"use client";
import { useEffect, useState } from "react";

type Item = { id:string; createdAt:string; name:string; storeName:string; contact:string; links:string; needs:string; interests:string[] };
const format = new Intl.DateTimeFormat("zh-TW",{ timeZone:"Asia/Taipei", dateStyle:"medium", timeStyle:"short" });

export default function Inbox() {
  const [page,setPage] = useState(0);
  const [data,setData] = useState<{ items:Item[]; unreadable:number; hasMore:boolean } | null>(null);
  const [status,setStatus] = useState("讀取中…");
  useEffect(() => {
    let active=true;
    fetch("/api/cms/inquiries?offset=" + page*25,{cache:"no-store"}).then(async (r) => {
      const x=await r.json();
      if (!active) return;
      if (!r.ok) { setStatus(x.error); return; }
      setData(x); setStatus(x.items.length ? "" : "目前沒有可顯示的申請。");
    }).catch(() => { if(active) setStatus("無法讀取，請重新整理。"); });
    return ()=>{active=false;};
  },[page]);
  function move(next:number){setData(null);setStatus("讀取中…");setPage(next);}
  return <section aria-label="申請內容">
    <p role="status">{status}</p>
    {!!data?.unreadable && <p>有 {data.unreadable} 筆無法解密，請檢查金鑰或查看匯出紀錄。</p>}
    {data?.items.map((x)=><article className="cms-article" key={x.id}>
      <h2>{x.storeName || "未填店名"}</h2><p>{Number.isNaN(Date.parse(x.createdAt)) ? "時間未取得" : format.format(new Date(x.createdAt))}（台灣時間）</p>
      <dl><dt>姓名</dt><dd>{x.name}</dd><dt>聯絡方式</dt><dd>{x.contact}</dd><dt>想了解的服務</dt><dd>{x.interests.join("、") || "未選擇"}</dd><dt>需求</dt><dd><p>{x.needs}</p></dd>{x.links && <><dt>提供的網址或社群</dt><dd>{x.links}</dd></>}</dl>
    </article>)}
    <div className="btn-row">
      {page > 0 && <button className="btn btn-white" onClick={()=>move(page-1)}>上一頁</button>}
      {data?.hasMore && <button className="btn btn-white" onClick={()=>move(page+1)}>下一頁</button>}
    </div>
  </section>;
}
