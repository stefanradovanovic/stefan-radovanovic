import { Link } from "./Link.jsx";
import { aiPath, contact, forwardPath, github, pnd, studio } from "./content.js";
import desktop from "./assets/desktop.webp";
import typewriter from "./assets/typewriter-news.webp";
import { Print } from "./Print.jsx";

export const guides = [
  {
    path: forwardPath,
    service: "Forward-deployed engineering",
    title: "Forward Deployed Engineer for AI Automation | Stefan Radovanović",
    description: "See how Stefan Radovanović works with your team as a forward deployed engineer, from tracing one invoice discrepancy to testing a pilot in your own tools.",
    heading: "Forward deployed engineer",
    lead: "A supplier bills you €180 for shipping. The purchase order says delivery is included. Who catches the extra charge before the invoice gets paid?",
    image: desktop, width: 940, height: 832,
    caption: "Fig. 1.1 — Almost Logical, invoice demo",
    action: "Plan an automation pilot",
    sections: [
      {
        title: "Start with a disputed invoice",
        body: <>I’m Stefan Radovanović. As a forward-deployed engineer, I work alongside the people doing the job. For an invoice pilot, I’d ask the person who spotted the charge to walk me through the email, the order and the decision they made. That tells us which records the software needs and who can approve a change.</>,
      },
      {
        title: "Put the evidence beside the charge",
        body: <>In the <Link href={studio}>Almost Logical demo</Link>, the €180 shipping fee is the exception. Reading the invoice alone won’t reveal it. The check needs the delivery terms from the matching order. I’d show the reviewer both lines together and let them decide whether to ask the supplier for a correction.</>,
      },
      {
        title: "Test the cases that look alike",
        body: <>I’d run the pilot on past invoices with known outcomes. Include one where freight was agreed separately, one where delivery was included and one with no matching order. The first charge can pass this check. The second needs a flag. The third needs a person to find the order before anyone makes a call.</>,
      },
      {
        title: "Decide whether to roll it out",
        body: <>Run the check alongside the existing process. Count missed charges, false alarms and minutes spent reviewing each invoice. Compare that time with the manual baseline, including the work of resolving exceptions. If the pilot helps, the next step is to put the check inside the team’s existing approval flow.</>,
      },
    ],
  },
  {
    path: aiPath,
    service: "AI engineering",
    title: "AI Engineer for Local AI and Automation | Stefan Radovanović",
    description: "AI engineer Stefan Radovanović explains how he checks news summaries at Pravo na dlanu, runs Qwen offline in Relay CRM and limits model costs.",
    heading: "AI engineer",
    lead: "A model can tell me which sentences matter in a news report. I can check every word of the resulting summary if I ask it for sentence numbers.",
    image: typewriter, width: 1375, height: 1144,
    caption: "Fig. 2.1 — Pravo na dlanu, news desk",
    action: "Discuss an AI system",
    sections: [
      {
        title: "Keep the original wording",
        body: <>I’m Stefan Radovanović. As an AI engineer, I decide which parts of a task a model can handle and which parts I can check in code. For the <Link href={pnd + "/vesti"}>Pravo na dlanu news desk</Link>, I give IBM Granite numbered sentences and ask it to select two to five. TypeScript checks for repeats, length and relevance, then assembles the original sentences in order. If the selection fails, the system can use an existing excerpt.</>,
      },
      {
        title: "Separate a topic from an event",
        body: <>A debate and a vote on the same bill can mention the same people. They still belong in separate stories. To group reports from 35 sources, I use Llama 3.3 on Cloudflare Workers AI to compare the action, participants, timing and outcome. A model confidence score below 95 out of 100 rules out an automatic match.</>,
      },
      {
        title: "Choose where the model runs",
        body: <>In <Link href="/#relay">Relay CRM</Link>, the question is whether a salesperson can ask about a client while offline. I connected the desktop app to a local Qwen model. After the initial download, inference runs on the device. A separate Node.js service handles shared records in PostgreSQL.</>,
      },
      {
        title: "Set a budget before a call",
        body: <>On the news desk, an early rush of reports could use up the day’s model allowance. I reserve capacity in a Cloudflare Durable Object before each call and keep a separate allowance for urgent reports. You can follow the <Link href="/#automation">full case study</Link> or inspect the <Link href={github + "/pravo-na-dlanu/blob/master/scripts/news-budget.mjs"}>budget checks in the source code</Link>.</>,
      },
    ],
  },
];

export function Guide({ page }) {
  const other = guides.find((guide) => guide !== page);
  return (
    <div className="guide">
      <main>
        <div className="rule mono">/ Consulting <span>Belgrade, Serbia</span></div>
        <article>
          <div className="guide-intro">
            <h1>{page.heading}<span>.</span></h1>
            <p>{page.lead}</p>
          </div>
          <figure>
            <Print name={page.image === typewriter ? "typewriter-news" : "desktop"} src={page.image}
              sizes="(max-width:759px) min(85vw, 370px), min(38vw, 515px)" alt="" width={page.width} height={page.height} fetchPriority="high" />
            <figcaption className="caption mono">{page.caption}</figcaption>
          </figure>
          <div className="guide-text">
            {page.sections.map(({ title, body }, index) => (
              <section key={title}>
                <span className="mono" aria-hidden="true">/ 0{index + 1}</span>
                <h2>{title}</h2>
                <p>{body}</p>
              </section>
            ))}
            <Link className="pill" href={contact(page.action)}>{page.action} ↗</Link>
          </div>
        </article>
        <div className="guide-end mono">
          <Link href="/#projects">← All projects</Link>
          <Link href={other.path}>{other.service} →</Link>
        </div>
      </main>
    </div>
  );
}
