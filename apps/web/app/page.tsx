'use client';

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import type {
  BoardMessage,
  ClientToServerEvents,
  ServerToClientEvents
} from '@onlineboard/shared';

const DEFAULT_SERVER_URL = 'http://localhost:4000';

export default function HomePage() {
  const [messages, setMessages] = useState<BoardMessage[]>([]);
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket<ServerToClientEvents, ClientToServerEvents> | null>(null);

  const serverUrl = useMemo(
    () => process.env.NEXT_PUBLIC_SERVER_URL ?? DEFAULT_SERVER_URL,
    []
  );

  useEffect(() => {
    const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(serverUrl, {
      transports: ['websocket'],
      autoConnect: true
    });

    socketRef.current = socket;

    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));
    socket.on('board:initial_state', (initial) => {
      setMessages(initial);
    });
    socket.on('board:message', (message) => {
      setMessages((prev) => [...prev, message]);
    });
    socket.on('board:cleared', () => {
      setMessages([]);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [serverUrl]);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const trimmedText = text.trim();
      if (!trimmedText) return;

      socketRef.current?.emit('board:message', {
        author: author.trim() || 'anonymous',
        text: trimmedText
      });

      setText('');
    },
    [author, text]
  );

  const handleClear = useCallback(() => {
    socketRef.current?.emit('board:clear');
  }, []);

  return (
    <main className="container">
      <section className="panel">
        <header className="panelHeader">
          <h1>OnLineBoard</h1>
          <span className={isConnected ? 'status statusOnline' : 'status statusOffline'}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </header>

        <form className="messageForm" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="author">Name</label>
            <input
              id="author"
              name="author"
              type="text"
              placeholder="Your name"
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
              maxLength={50}
            />
          </div>

          <div className="field">
            <label htmlFor="message">Message</label>
            <textarea
              id="message"
              name="message"
              placeholder="Share an idea"
              value={text}
              onChange={(event) => setText(event.target.value)}
              rows={3}
              maxLength={500}
            />
          </div>

          <div className="actions">
            <button type="submit" disabled={!text.trim()}>
              Post
            </button>
            <button type="button" onClick={handleClear} className="secondary">
              Clear board
            </button>
          </div>
        </form>

        <ul className="messageList">
          {messages.map((message) => (
            <li key={message.id} className="message">
              <header>
                <span className="author">{message.author}</span>
                <time dateTime={new Date(message.timestamp).toISOString()}>
                  {new Date(message.timestamp).toLocaleString()}
                </time>
              </header>
              <p>{message.text}</p>
            </li>
          ))}
          {messages.length === 0 && <li className="empty">No messages yet. Be the first!</li>}
        </ul>
      </section>
    </main>
  );
}
