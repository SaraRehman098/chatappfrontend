import { useEffect, useState } from "react";
import ChatRoom from "./components/ChatRoom";
import JoinGroup from "./components/JoinGroup";
import "./App.css";
import { io } from "socket.io-client";

const SOCKET_URL = "https://chatappbackend-production-10890cfa.up.railway.app";

function App() {
  const [joined, setJoined] = useState(false);
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("");
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const newSocket = io(SOCKET_URL, {
      reconnection: true,
      reconnectionAttempts: 3,
    });

    setSocket(newSocket);

    newSocket.on("connect", () => {
      console.log("Connected to server");
    });

    newSocket.on("connect_error", (error) => {
      console.log("Server not connected:", error.message);
    });

    newSocket.on("disconnect", () => {
      console.log("Disconnected from server");
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  // Join Group
  const handleJoin = ({ username, room }) => {
    const cleanUsername = username.trim();
    const cleanRoom = room.trim();

    if (!cleanUsername || !cleanRoom) return;

    setUsername(cleanUsername);
    setRoom(cleanRoom);

    // Backend connected ho to join event send hoga
    if (socket?.connected) {
      socket.emit("join", cleanRoom);
    }

    // Backend ke baghair bhi chat screen open hogi
    setJoined(true);
  };

  // Leave Group
  const handleLeave = () => {
    setUsername("");
    setRoom("");
    setJoined(false);
  };

  return (
    <main className="app-container">
      {!joined ? (
        <JoinGroup onJoin={handleJoin} />
      ) : (
        <ChatRoom
          username={username}
          room={room}
          socket={socket}
          onLeave={handleLeave}
        />
      )}
    </main>
  );
}

export default App;
