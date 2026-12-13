import { useEffect, useRef, useState } from 'react';
import api from '../api';
import { useAuth, useSocketEvent } from '../AuthContext';

// Customer <-> rider chat for one order. The parent page must join the
// order room with useOrderRoom(orderId) so new messages arrive live.
export default function Chat({ orderId, enabled }) {
  const { socket, user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const boxRef = useRef(null);

  useEffect(() => {
    api.get(`/orders/${orderId}/messages`).then((r) => setMessages(r.data)).catch(() => {});
  }, [orderId]);

  useSocketEvent('chat:message', (msg) => {
    if (msg.order === orderId) setMessages((prev) => [...prev, msg]);
  });

  useEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [messages]);

  const send = (e) => {
    e.preventDefault();
    if (!text.trim() || !socket) return;
    socket.emit('chat:send', { orderId, text }, (res) => setError(res?.error || ''));
    setText('');
  };

  return (
    <div className="card">
      <h3>Chat</h3>
      <div className="chat-box" ref={boxRef}>
        {messages.length === 0 && <p className="muted">No messages yet.</p>}
        {messages.map((m) => (
          <div key={m._id} className={`msg ${m.sender === user._id ? 'mine' : ''}`}>
            <small>{m.senderName} · {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
            <div>{m.text}</div>
          </div>
        ))}
      </div>
      {enabled ? (
        <form onSubmit={send} className="row">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." />
          <button className="btn">Send</button>
        </form>
      ) : (
        <p className="muted">Chat is open while a rider is delivering this order.</p>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  );
}
