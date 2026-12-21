import { useMemo, useState } from "react";
import { MessageCircle, Search, Send, Users } from "lucide-react";
import AppShell from "../components/common/AppShell";
import "../Dashboard.css";

const initialChats = [
  {
    id: 1,
    name: "Arun Kumar",
    avatar: "A",
    role: "Frontend Developer",
    online: true,
    messages: [
      { id: 1, text: "Hey! How is the website redesign going?", sender: "them", time: "10:20 AM" },
      { id: 2, text: "It’s going well! The homepage design is almost ready.", sender: "me", time: "10:22 AM" },
      { id: 3, text: "Great! Please share the latest update.", sender: "them", time: "10:25 AM" },
    ],
  },
  {
    id: 2,
    name: "Priya Sharma",
    avatar: "P",
    role: "UI/UX Designer",
    online: true,
    messages: [
      { id: 1, text: "Hi! I’ve completed the mobile app wireframes.", sender: "them", time: "11:00 AM" },
      { id: 2, text: "That’s great. I’ll review them shortly.", sender: "me", time: "11:05 AM" },
    ],
  },
  {
    id: 3,
    name: "Rahul",
    avatar: "R",
    role: "Backend Developer",
    online: false,
    messages: [
      { id: 1, text: "The API integration is ready for testing.", sender: "them", time: "Yesterday" },
    ],
  },
];

const Messages = () => {
  const [chats, setChats] = useState(initialChats);
  const [activeChat, setActiveChat] = useState(1);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const filteredChats = useMemo(() => chats.filter((chat) =>
    chat.name.toLowerCase().includes(search.toLowerCase())
  ), [chats, search]);
  const currentChat = chats.find((chat) => chat.id === activeChat);

  const sendMessage = (event) => {
    event.preventDefault();
    const text = message.trim();
    if (!text || !currentChat) return;
    setChats((previous) => previous.map((chat) => chat.id === activeChat
      ? {
          ...chat,
          messages: [...chat.messages, {
            id: Date.now(),
            text,
            sender: "me",
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          }],
        }
      : chat
    ));
    setMessage("");
  };

  return (
    <AppShell>
      <section className="page-section messages-page">
        <div className="page-intro-row">
          <div>
            <span className="eyebrow">KEEP IN TOUCH</span>
            <h2 className="page-title">Good work starts with a conversation.</h2>
            <p className="page-lede">A lightweight place to keep your team connected.</p>
          </div>
          <span className="preview-pill"><MessageCircle size={14} /> LOCAL PREVIEW</span>
        </div>

        <div className="notice-banner">
          <span className="notice-banner-icon"><MessageCircle size={17} /></span>
          <p><strong>Messages are a UI preview.</strong> Conversations and messages are held only in page state and are not saved to Supabase.</p>
        </div>

        <div className="messages-layout content-panel">
          <aside className="conversation-sidebar">
            <div className="conversation-heading">
              <div><span className="eyebrow">WORKSPACE</span><h2>Conversations</h2></div>
              <span className="conversation-count">{chats.length}</span>
            </div>
            <label className="search-field conversation-search">
              <Search size={16} />
              <input type="search" placeholder="Find a teammate…" value={search} onChange={(event) => setSearch(event.target.value)} />
            </label>
            <div className="conversation-list">
              {filteredChats.map((chat) => {
                const lastMessage = chat.messages[chat.messages.length - 1];
                return (
                  <button type="button" key={chat.id} className={`conversation-item${activeChat === chat.id ? " conversation-item-active" : ""}`} onClick={() => setActiveChat(chat.id)}>
                    <span className={`chat-avatar chat-avatar-${chat.id}`}>{chat.avatar}{chat.online && <i />}</span>
                    <span className="conversation-preview">
                      <span className="conversation-person"><strong>{chat.name}</strong><time>{lastMessage?.time}</time></span>
                      <span className="conversation-last-message">{lastMessage?.text}</span>
                    </span>
                  </button>
                );
              })}
              {!filteredChats.length && <div className="conversation-empty">No teammates match that search.</div>}
            </div>
            <div className="conversation-footer"><Users size={15} /> Sample conversations</div>
          </aside>

          {currentChat ? (
            <section className="chat-panel">
              <header className="chat-header">
                <span className={`chat-avatar chat-avatar-${currentChat.id}`}>{currentChat.avatar}{currentChat.online && <i />}</span>
                <div className="chat-contact"><strong>{currentChat.name}</strong><span>{currentChat.role} · {currentChat.online ? "Online" : "Away"}</span></div>
                <span className="preview-pill">NOT PERSISTED</span>
              </header>
              <div className="chat-message-list">
                <div className="chat-day-divider"><span>Today</span></div>
                {currentChat.messages.map((item) => (
                  <div className={`message-line message-line-${item.sender}`} key={item.id}>
                    <div className="message-bubble">
                      <p>{item.text}</p>
                      <time>{item.time}</time>
                    </div>
                  </div>
                ))}
              </div>
              <form className="message-composer" onSubmit={sendMessage}>
                <input aria-label="Write a message" type="text" placeholder="Write a message…" value={message} onChange={(event) => setMessage(event.target.value)} />
                <button type="submit" className="button button-primary" disabled={!message.trim()} aria-label="Send message"><Send size={17} /><span>Send</span></button>
              </form>
            </section>
          ) : (
            <div className="chat-empty"><MessageCircle size={28} /><strong>Select a conversation</strong><span>Choose a teammate to see the conversation preview.</span></div>
          )}
        </div>
      </section>
    </AppShell>
  );
};

export default Messages;
