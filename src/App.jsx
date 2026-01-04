import { useEffect, useRef, useState } from 'react';
import { getOpenrouter, personas } from './js/openrouterService.js';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

function App() {
  const [data, setData] = useState(null);
  const [messages, setMessages] = useState([]);
  const inputRef = useRef(null);
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    if (!(data?.input && data?.persona)) return;

    const { instructions } = personas.find(
      (item) => item.value === data.persona
    );

    fetchMessages({
      input: data.input,
      instructions,
    });

    async function fetchMessages(data) {
      const client = await getOpenrouter(data);
      let content = '';
      setIsFetching(true);
      for await (const delta of client.getTextStream()) {
        content += delta;
      }
      setMessages((prev) => [...prev, { role: 'assistant', content }]);

      setIsFetching(false);
      setData(null);
    }

    let current = inputRef.current;
    return () => {
      if (inputRef) {
        current.value = '';
        current.focus();
      }
    };
  }, [messages, data]);

  async function handleSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const formData = new FormData(form);
    setIsFetching(true);
    setData(Object.fromEntries(formData));
    setMessages([
      ...messages,
      { role: 'user', content: formData.get('input') },
    ]);
  }

  function renderMessages() {
    if (!messages.length) return null;

    return messages.map((message, index) => {
      return (
        <div className={`message ${message.role}`} key={index}>
          {message.role === 'assistant' ? (
            <Markdown md={message.content} />
          ) : (
            message.content
          )}
        </div>
      );
    });
  }

  function Markdown({ md }) {
    const html = marked.parse(md ?? '');
    if (!html) return null;
    const safe = DOMPurify.sanitize(html);
    return (
      <div className="markdown" dangerouslySetInnerHTML={{ __html: safe }} />
    );
  }

  return (
    <div id="app">
      <main id="chat-container">
        <div id="messages-container">
          {renderMessages()}
          {isFetching && (
            <div className="message assistant">
              <div className="loading-indicator">
                <div className="dot"></div>
                <div className="dot"></div>
                <div className="dot"></div>
              </div>
            </div>
          )}
        </div>
      </main>
      <form id="chat-form" onSubmit={handleSubmit}>
        <input
          type="text"
          id="message-input"
          name="input"
          placeholder="Type a message..."
          disabled={isFetching}
          autoComplete="off"
          ref={inputRef}
        />
        <button
          type="submit"
          id="send-button"
          aria-label="Send message"
          disabled={isFetching}
        >
          ↑
        </button>
        <div className="selector-container">
          <select name="persona" id="persona-selector">
            {personas.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </form>
    </div>
  );
}

export default App;
