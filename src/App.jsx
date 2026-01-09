import { useEffect, useRef, useState } from 'react';
import { client } from './js/openrouterService.js';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { getTotalTokenCount, splitForSummary } from './js/utils.js';
import initialMessages from './js/conversation.js';

function App() {
  const [prompt, setPrompt] = useState('');
  const [summary, setSummary] = useState('');
  const contextMessagesRef = useRef([]);
  const [messages, setMessages] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [collapsed, setCollapsed] = useState(true);
  const inputRef = useRef(null);

  const totalTokenCount = getTotalTokenCount(contextMessagesRef.current);
  const maxTokens = client.calculateMaxTokens();
  const modelTokens = client.getModelTokens();

  useEffect(() => {
    if (!prompt.length) return;

    handleConversation().then((content) => {
      setMessages((prev) => [
        ...prev,
        { role: 'user', content: prompt },
        { role: 'assistant', content },
      ]);
      contextMessagesRef.current = [
        ...contextMessagesRef.current,
        { role: 'user', content: prompt },
        { role: 'assistant', content },
      ];
      setPrompt('');
      setIsFetching(false);
    });

    async function handleConversation() {
      setIsFetching(true);

      if (totalTokenCount > maxTokens) {
        const { messagesToSummarize, messagesToKeep } = splitForSummary(
          messages,
          maxTokens
        );

        const summaryClient =
          await client.callModelSummary(messagesToSummarize);
        const summaryText = await summaryClient.getText();
        setSummary(() => summaryText);
        contextMessagesRef.current = [
          { role: 'assistant', content: summaryText },
          ...messagesToKeep,
        ];
      }

      const promptMessage = { role: 'user', content: prompt };
      const chatClient = await client.callModel([
        ...contextMessagesRef.current,
        promptMessage,
      ]);

      return await chatClient.getText();
    }

    let current = inputRef.current;
    return () => {
      if (inputRef) {
        current.value = '';
        current.focus();
      }
    };
  }, [prompt]);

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

        <div id="counters">
          <span id="total-tokens-counter">{totalTokenCount} total tokens</span>
          <span className="separator">•</span>
          <span id="context-tokens-counter">{modelTokens} context tokens</span>
        </div>

        {summary.length > 0 && <Summary summary={summary} />}
      </main>

      <footer>
        <form id="chat-form" onSubmit={handleSubmit}>
          <input
            type="text"
            id="message-prompt"
            name="prompt"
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
        </form>
      </footer>
    </div>
  );

  async function handleSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const promptValue = form.prompt.value;
    setIsFetching(true);
    setPrompt(promptValue);
    // setMessages([...messages, { role: 'user', content: promptValue }]);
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

  function Summary({ summary }) {
    return (
      <div id="summary-card">
        <div id="summary-header" onClick={() => setCollapsed(!collapsed)}>
          <span>Context Summary</span>
          <span id="summary-toggle">▼</span>
        </div>
        <div id="summary-content" className={collapsed ? 'collapsed' : ''}>
          <Markdown md={summary} />
        </div>
      </div>
    );
  }

  function Markdown({ md }) {
    const html = marked.parse(md ?? '');
    if (!html) return null;
    const safe = DOMPurify.sanitize(html);
    return (
      <div className="markdown" dangerouslySetInnerHTML={{ __html: safe }} />
    );
  }
}

export default App;
