import React, { useState } from "react";

const JoinGroup = ({ onJoin }) => {
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("Pink Vibes");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (username.trim() && room.trim()) {
      onJoin({
        username: username.trim(),
        room: room.trim(),
      });
    }
  };

  return (
    <div className="join-group-container">
      <div className="join-logo">🎀</div>

      <h2>Pink Vibes</h2>

      <p className="join-description">
        A little space for lovely conversations, friendship and beautiful
        memories. 💗
      </p>

      <form className="join-group-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label>Your Name</label>
          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label>Group Name</label>
          <input
            type="text"
            placeholder="Enter group name"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            required
          />
        </div>

        <button type="submit">Join Group →</button>
      </form>

      <p className="join-footer">Made for conversations & connections ♡</p>
    </div>
  );
};

export default JoinGroup;
