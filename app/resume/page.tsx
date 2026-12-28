import { ArrowLeft, Download } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { education, experience, leadership, skills } from "../bio";
import { contacts, contributions, heading, highlights } from "./content";
import { PortfolioLink } from "./navigation";
import "./resume.css";

export const metadata = {title:"Jaidev B · Résumé"};

export default function Resume() {
  return <main className="resume">
    <nav aria-label="Résumé actions">
      <Suspense fallback={<Link href="/"><ArrowLeft/> Portfolio</Link>}>
        <PortfolioLink><ArrowLeft/> Portfolio</PortfolioLink>
      </Suspense>
      <a href="/Jaidev-B.pdf" download><Download/> Download PDF</a>
    </nav>
    <article>
      <header>
        <h1>Jaidev B</h1>
        <div>{heading} <span>·</span> Coimbatore, India</div>
        <address>{contacts.map(([name,url])=><a key={url} href={url}>{name}</a>)}</address>
      </header>
      <h2>Experience</h2>
      {experience.map(job=><section key={job.id}>
        <h3><span>{job.company} <em>{job.role}</em></span><time>{job.dates}</time></h3>
        <ul>{contributions[job.id].map(text=><li key={text}>{text}</li>)}</ul>
      </section>)}
      <h2>Selected projects</h2>
      {highlights.map(({name,note,text,url})=><section key={name}>
        <h3>{url?<a href={url}>{name}</a>:name}<em>{note}</em></h3>
        <p>{text}</p>
      </section>)}
      <h2>Technical skills</h2>
      {skills.map(([name,text])=><div key={name}><b>{name}:</b> {text}</div>)}
      <h2>Education</h2>
      <h3>{education.school}<time>{education.dates}</time></h3>
      <div className="degree">{education.degree}<span>{education.grade}</span></div>
      <h2>Leadership</h2>
      <p>{leadership}</p>
    </article>
  </main>;
}
