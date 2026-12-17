"use client";

import { startTransition, type FormEvent } from "react";

/**
 * 送出表單但「不清空欄位」：React 的 <form action> 送出後會自動重設表單，
 * 輸入錯誤時使用者得全部重填。改用 onSubmit 手動呼叫 action，保留已輸入的內容。
 */
export function keepValues(run: (fd: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => run(fd));
  };
}
