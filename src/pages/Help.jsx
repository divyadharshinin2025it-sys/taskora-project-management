import { useMemo, useState } from "react";
import {
  BookOpen,
  ChevronDown,
  CircleHelp,
  LifeBuoy,
  Mail,
  MessageCircle,
  Search,
  Send,
} from "lucide-react";
import AppShell from "../components/common/AppShell";
import "../Dashboard.css";

const faqs = [
  {
    question: "How do I create a new project?",
    answer: "Choose New project from the header or Projects page. Project details are stored in the Supabase projects table.",
  },
  {
    question: "Can I edit a project after creating it?",
    answer: "Yes. Open Projects, choose View project, then Edit project. Your account’s RLS permissions still apply.",
  },
  {
    question: "How do I manage tasks?",
    answer: "Open My tasks to create, edit, delete, search, and update the status of tasks stored in Supabase.",
  },
  {
    question: "Are team members and messages connected to the database?",
    answer: "Not yet. The Team roster and Messages conversations are local UI previews and are not persisted to Supabase.",
  },
  {
    question: "Are notification preferences saved?",
    answer: "Notification controls are currently a visual preview. They are not saved to a backend.",
  },
  {
    question: "How do I change my profile name?",
    answer: "Open Settings and save your name. Taskora updates the full_name metadata on your Supabase Auth user.",
  },
];

const Help = () => {
  const [search, setSearch] = useState("");
  const [openFaq, setOpenFaq] = useState(0);
  const [message, setMessage] = useState("");
  const [previewVisible, setPreviewVisible] = useState(false);

  const filteredFaqs = useMemo(() => faqs.filter((faq) =>
    `${faq.question} ${faq.answer}`.toLowerCase().includes(search.toLowerCase())
  ), [search]);

  const handlePreview = (event) => {
    event.preventDefault();
    if (!message.trim()) return;
    setPreviewVisible(true);
  };

  return (
    <AppShell>
      <section className="page-section help-page">
        <div className="help-hero content-panel">
          <div className="help-hero-icon"><LifeBuoy size={23} /></div>
          <span className="eyebrow">HERE WHEN YOU NEED US</span>
          <h2>How can we help?</h2>
          <p>Search the guides below or find out what’s connected today.</p>
          <label className="search-field help-search">
            <Search size={17} />
            <input type="search" placeholder="Search a question…" value={search} onChange={(event) => setSearch(event.target.value)} />
          </label>
        </div>

        <div className="help-resource-grid">
          <article className="content-panel help-resource-card">
            <span className="help-resource-icon"><BookOpen size={19} /></span>
            <div><strong>Product guide</strong><p>Project and task workflows are backed by your Supabase data.</p></div>
          </article>
          <article className="content-panel help-resource-card">
            <span className="help-resource-icon"><MessageCircle size={19} /></span>
            <div><strong>Collaboration preview</strong><p>Team and message screens are visual previews until backend tables are connected.</p></div>
          </article>
          <article className="content-panel help-resource-card">
            <span className="help-resource-icon"><Mail size={19} /></span>
            <div><strong>Support contact</strong><p>No support endpoint is configured yet. You can draft a message below.</p></div>
          </article>
        </div>

        <div className="help-content-grid">
          <section className="content-panel faq-panel">
            <div className="panel-heading">
              <div><span className="eyebrow">QUICK ANSWERS</span><h2>Frequently asked</h2></div>
              <CircleHelp size={19} className="panel-heading-icon" />
            </div>
            <div className="faq-list">
              {filteredFaqs.length ? filteredFaqs.map((faq, index) => (
                <article className={`faq-item${openFaq === index ? " faq-item-open" : ""}`} key={faq.question}>
                  <button type="button" className="faq-question" onClick={() => setOpenFaq(openFaq === index ? -1 : index)} aria-expanded={openFaq === index}>
                    <span>{faq.question}</span><ChevronDown size={17} />
                  </button>
                  {openFaq === index && <p className="faq-answer">{faq.answer}</p>}
                </article>
              )) : <p className="faq-empty">No answers found. Try a broader search.</p>}
            </div>
          </section>

          <section className="content-panel support-panel">
            <span className="help-resource-icon"><Mail size={19} /></span>
            <span className="eyebrow">SHARE FEEDBACK</span>
            <h2>Still have a question?</h2>
            <p>This form is a local preview; messages are not delivered to a support team.</p>
            <form className="form-stack" onSubmit={handlePreview}>
              <label className="field-label" htmlFor="support-message">Your message</label>
              <textarea id="support-message" className="form-control" rows="5" required value={message} onChange={(event) => { setMessage(event.target.value); setPreviewVisible(false); }} placeholder="Tell us what you need help with…" />
              {previewVisible && <p className="ui-only-note">Preview only — your message has not been sent. A support endpoint is required to deliver it.</p>}
              <button type="submit" className="button button-primary"><Send size={15} /> Preview message</button>
            </form>
          </section>
        </div>
      </section>
    </AppShell>
  );
};

export default Help;
