import Image from "next/image";
import type { ReactNode } from "react";
import emblem from "../../../public/brand/logo-emblem.png";

export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="adm-auth">
      <div className="adm-auth-card">
        <div className="adm-brand">
          <Image src={emblem} alt="" height={40} />
          <div>
            日月數位行銷
            <small>CONTENT MANAGEMENT</small>
          </div>
        </div>
        <h1 style={{ textAlign: "center", marginBottom: 18 }}>{title}</h1>
        {children}
      </div>
    </main>
  );
}
