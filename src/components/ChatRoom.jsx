import { useEffect, useRef, useState } from "react";

const MAX_MEDIA_BYTES = 5 * 1024 * 1024;

function MessageBody({ msg }) {
  const type = msg.type || "text";

  if (type === "image" && msg.data) {
    return (
      <div className="chat-media-wrap">
        <img
          src={msg.data}
          alt={msg.text || "Shared image"}
          className="chat-media chat-image"
        />
        {msg.text ? (
          <span className="chat-media-caption">{msg.text}</span>
        ) : null}
      </div>
    );
  }

  if (type === "video" && msg.data) {
    return (
      <div className="chat-media-wrap">
        <video src={msg.data} controls className="chat-media chat-video" />
        {msg.text ? (
          <span className="chat-media-caption">{msg.text}</span>
        ) : null}
      </div>
    );
  }

  return <span>{msg.text}</span>;
}

const ChatRoom = ({ username, room, socket, onLeave }) => {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!socket) return;

    const onMessage = (msg) => {
      setMessages((prev) => [...prev, msg]);
    };

    socket.on("message", onMessage);

    return () => {
      socket.off("message", onMessage);
    };
  }, [socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  const emitPacket = (packet) => {
    if (socket && socket.connected) {
      socket.emit("send", packet);
    } else {
      alert("Connection lost. Please refresh and try again.");
    }
  };

  const handleSend = (e) => {
    e.preventDefault();

    if (!message.trim()) return;

    emitPacket({
      type: "text",
      text: message.trim(),
      room,
      username,
    });

    setMessage("");
  };

  const handleMediaSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");

    if (!isImage && !isVideo) {
      window.alert("Please choose an image or video file.");
      return;
    }

    if (file.size > MAX_MEDIA_BYTES) {
      window.alert("File is too large. Maximum size is 5 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      emitPacket({
        type: isImage ? "image" : "video",
        text: file.name,
        data: reader.result,
        room,
        username,
      });
    };

    reader.onerror = () => {
      window.alert("Could not read that file.");
    };

    reader.readAsDataURL(file);
  };

  return (
    <div className="chatroom-container">
      <div className="chatroom-header">
        <div className="chat-header-info">
          <div className="group-avatar">🎀</div>

          <div>
            <h2>
              {room}
              <span className="group-tag">GROUP CHAT</span>
            </h2>

            <p className="chat-subtitle">Welcome, {username} 💗</p>
          </div>
        </div>

        <button className="leave-btn" onClick={onLeave}>
          Leave Group
        </button>
      </div>

      <div className="chat-messages">
        {messages.length === 0 && (
          <div
            style={{
              textAlign: "center",
              margin: "auto",
              color: "#c49aaa",
              lineHeight: "1.8",
            }}
          >
            <div style={{ fontSize: "40px" }}>🌸</div>
            <strong>Welcome to {room}!</strong>
            <div>Start a beautiful conversation.</div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`chat-message${msg.username === username ? " own" : ""}`}
          >
            <span className="chat-username">{msg.username}</span>

            <MessageBody msg={msg} />
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-form" onSubmit={handleSend}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          className="chat-file-input"
          onChange={handleMediaSelect}
          aria-hidden="true"
          tabIndex={-1}
        />

        <button
          type="button"
          className="attach-btn"
          title="Send image or video"
          onClick={() => fileInputRef.current?.click()}
        >
          📎
        </button>

        <input
          type="text"
          placeholder="Write something lovely..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <button type="submit">Send ♡</button>
      </form>
    </div>
  );
};

export default ChatRoom;
