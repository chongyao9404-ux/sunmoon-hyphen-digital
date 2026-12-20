"use client";

import { useEffect, useState, type FormEvent } from "react";
import { type Content, type Snapshot } from "@/lib/cms/model";

const names = ["搜尋健檢", "品牌與內容", "網站與推廣"];
export default function Editor() {
  const [state, setState] = useState<Snapshot | null>(null);
  const [content, setContent] = useState<Content | null>(null);
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    let ignore = false;
    fetch("/api/cms", { cache:"no-store" }).then(async r => {
      if (ignore) return;
      if (r.status === 503) { setEnabled(false); setMessage("後台尚未啟用。請先設定登入碼和內容儲存。"); }
      if (r.ok) { const data: Snapshot = await r.json(); if (!ignore) { setState(data); setContent(data.draft); } }
    }).catch(() => { if (!ignore) setMessage("無法連到後台，請重新整理。"); });
    return () => { ignore = true; };
  }, []);

  async function request(action: string, extra?: object) {
    setBusy(true); setMessage("");
    try {
      const r = await fetch("/api/cms", { method:"POST", headers:{ "Content-Type": "application/json" }, body:JSON.stringify({ action, ...extra }), cache:"no-store" });
      const data = await r.json();
      if (!r.ok) { setMessage(data.error || "操作失敗。"); return; }
      if (action === "login") { setToken(""); window.location.reload(); return; }
      if (action === "logout") { setState(null);setContent(null);setMessage("已登出。");return; }
      setState(data); setContent(data.draft);
      setMessage(action === "publish" ? "已發布到目前這個網站版本。" : "草稿已儲存，未改動公開內容。");
    } catch { setMessage("無法連到後台，未確認儲存。"); }
    finally { setBusy(false); }
  }

  function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); void request("login", { token }); }
  function update<K extends keyof Content>(key: K, value: Content[K]) {
    setContent(c => c && { ...c, [key]: value });
  }

  if (!enabled) return <p role="status">{message}</p>;
  if (!state || !content) return <form onSubmit={submit} className="cms-editor">
    <label>管理者登入碼<input value={token} onChange={e => setToken(e.target.value)} type="password" autoComplete="current-password" maxLength={64} required /></label>
    <button className="btn btn-gold" disabled={busy}>登入</button><p role="status">{message}</p>
  </form>;

  const values = content;
  const editArticle = (index: number, key: keyof Content["articles"][number], value: string) => update("articles", values.articles.map((a, i) => i === index ? { ...a, [key]:value } : a));

  return <div className="cms-editor">
    <p>留白會沿用網站原本文字或圖片。存草稿不會改到訪客看到的畫面。</p>
    <fieldset><legend>首頁</legend>
      <label>首頁標題<input value={values.title} maxLength={96} onChange={e => update("title",e.target.value)} /></label>
      <label>首頁介紹<textarea value={values.lead} maxLength={360} onChange={e => update("lead",e.target.value)} /></label>
      <label>首頁圖片網址（HTTPS）<input type="url" value={values.imageUrl} maxLength={500} onChange={e => update("imageUrl",e.target.value)} /></label>
      <label>圖片替代文字<input value={values.imageAlt} maxLength={100} onChange={e => update("imageAlt",e.target.value)} /></label>
    </fieldset>
    <fieldset><legend>首頁三個服務的簡介</legend>
      {names.map((name,index) => <label key={name}>{name}<textarea maxLength={220} value={values.services[index]} onChange={e => {
        const next: Content["services"] = [...values.services]; next[index] = e.target.value; update("services",next);
      }} /></label>)}
    </fieldset>
    <fieldset><legend>文章</legend>
      {values.articles.map((a,i) => <fieldset key={i}><legend>文章 {i+1}</legend>
        <label>標題<input value={a.title} maxLength={96} onChange={e => editArticle(i,"title",e.target.value)} /></label>
        <label>內文<textarea rows={7} value={a.body} maxLength={3500} onChange={e => editArticle(i,"body",e.target.value)} /></label>
        <label>圖片網址（HTTPS）<input type="url" value={a.imageUrl} maxLength={500} onChange={e => editArticle(i,"imageUrl",e.target.value)} /></label>
        <label>圖片替代文字<input value={a.imageAlt} maxLength={100} onChange={e => editArticle(i,"imageAlt",e.target.value)} /></label>
        <button type="button" className="btn btn-white" onClick={() => update("articles",values.articles.filter((_,j)=>j!==i))}>從草稿移除文章 {i+1}</button>
      </fieldset>)}
      <button type="button" className="btn btn-white" disabled={values.articles.length >= 12} onClick={() => update("articles",[...values.articles,{title:"",body:"",imageUrl:"",imageAlt:""}])}>新增文章</button>
    </fieldset>
    <div className="btn-row">
      <button className="btn btn-white" disabled={busy} onClick={() => request("draft",{ revision:state.revision, content:values })}>儲存草稿</button>
      <button className="btn btn-gold" disabled={busy} onClick={() => { if (window.confirm("發布後，這個網站的訪客就看得到新版內容。確定發布？")) void request("publish",{ revision:state.revision, content:values }); }}>發布到這個網站</button>
      <button className="btn btn-white" disabled={busy} onClick={() => request("logout")}>登出</button>
    </div>
    <p role="status">{message}</p>
  </div>;
}
