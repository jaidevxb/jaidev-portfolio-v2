"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";

type Props = { profile?: boolean; children: ReactNode; className?: string };

function portfolioPath(params: Pick<URLSearchParams,"get">) {
  const profile = params.get("section") === "profile";
  const section = profile ? "#background" : "";
  const query = new URLSearchParams();
  const hero = params.get("hero");
  if (hero && ["gesture","cascade","agents"].includes(hero)) query.set("hero",hero);
  return `/${query.size ? `?${query}` : ""}${section}`;
}

function ContextLink({profile,children,className}:Props) {
  const params = useSearchParams();
  const query = new URLSearchParams();
  if (profile) query.set("section","profile");
  const hero=params.get("hero");
  if (hero) query.set("hero",hero);
  return <Link className={className} href={query.size ? `/resume?${query}` : "/resume"}>{children}</Link>;
}

export function ResumeLink(props:Props) {
  return <Suspense fallback={<Link className={props.className} href="/resume">{props.children}</Link>}>
    <ContextLink {...props}/>
  </Suspense>;
}

export function PortfolioLink({children}:{children:ReactNode}) {
  const params = useSearchParams();
  return <Link href={portfolioPath(params)}>{children}</Link>;
}
