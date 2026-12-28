import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { education, experience, leadership, skills } from "../app/bio.ts";
import { contacts, contributions, heading, highlights } from "../app/resume/content.ts";

const escape = text => text.replace(/[&%$#_{}]/g, "\\$&");
const link = (name,url) => url ? `\\href{${url}}{${escape(name)}}` : escape(name);
const lines = [
  "\\begin{center}",
  "{\\fontsize{28}{30}\\selectfont\\bfseries Jaidev B}\\par\\vspace{2pt}",
  `{\\large ${escape(heading)}}\\quad\\textperiodcentered\\quad Coimbatore, India\\par\\vspace{3pt}`,
  contacts.map(([name,url])=>link(name,url)).join("\\quad\\textperiodcentered\\quad "),
  "\\end{center}\\vspace{-7pt}",
  "\\heading{Experience}",
  experience.map(({id,company,role,dates}) =>
    `\\entry{${escape(company)}}{${escape(role)}}{${dates}}\n\\begin{itemize}\n` +
    contributions[id].map(text => `\\item ${escape(text)}`).join("\n") + "\n\\end{itemize}"
  ).join("\n\\vspace{4pt}\n"),
  "\\heading{Selected projects}",
  highlights.map(({name,note,text,url}) =>
    `\\project{${link(name,url)}}{${note}}{${escape(text)}}`
  ).join("\n\\vspace{6pt}\n"),
  "\\heading{Technical skills}",
  ...skills.map(([name,text])=>`\\textbf{${escape(name)}:} ${escape(text)}\\par`),
  "\\heading{Education}",
  `\\entry{${escape(education.school)}}{}{${education.dates}}`,
  `${escape(education.degree)}\\hfill ${education.grade}\\par`,
  "\\heading{Leadership}",escape(leadership),
];

const dir = mkdtempSync(join(tmpdir(),"jaidev-resume-"));
try {
  copyFileSync(new URL("Jaidev-B.tex",import.meta.url),join(dir,"Jaidev-B.tex"));
  writeFileSync(join(dir,"content.tex"),lines.join("\n"));
  execFileSync(process.env.TECTONIC || "tectonic",["--keep-logs","Jaidev-B.tex"],{cwd:dir,stdio:"inherit"});
  const log=readFileSync(join(dir,"Jaidev-B.log"),"utf8");
  if (/Overfull \\[hv]box|Missing character:|Output written on .+ \(\d+ pages/.test(log)) {
    throw new Error("Résumé layout or font issue: " + log.split("\n").filter(line=>/Overfull|Missing character|Output written/.test(line)).join("\n"));
  }
  copyFileSync(join(dir,"Jaidev-B.pdf"),new URL("../public/Jaidev-B.pdf",import.meta.url));
} finally {
  rmSync(dir,{recursive:true,force:true});
}
