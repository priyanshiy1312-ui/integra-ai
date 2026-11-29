"use client";

import { useRef, useState } from "react";
import {
  CallingState,
  StreamTheme,
  useCall,
} from "@stream-io/video-react-sdk";
import { CallLobby } from "./call-lobby";
import { CallActive } from "./call-active";
import { CallEnded } from "./call-ended";

interface Props {
  meetingId: string;
  meetingName: string;
}

export const CallUI = ({ meetingId, meetingName }: Props) => {
  const call = useCall();
  const [show, setShow] = useState<"lobby" | "call" | "ended">("lobby");
  const leaving = useRef(false);

  const handleJoin = async () => {
    if (!call) return;
    await call.join();
    setShow("call");
  };

  const handleLeave = async () => {
    if (!call || leaving.current) return;

    leaving.current = true;

    try {
      if (call.state.callingState !== CallingState.LEFT) {
        try {
          await call.endCall();
        } catch (error) {
          console.error("Failed to end Stream call:", error);
        }

        if (call.state.callingState !== CallingState.LEFT) {
          try {
            await call.leave();
          } catch (error) {
            console.error("Failed to leave Stream call:", error);
          }
        }
      }
    } finally {
      setShow("ended");
    }
  };

  return (
    <StreamTheme className="h-full">
      {show === "lobby" && <CallLobby onJoin={handleJoin} />}

      {show === "call" && (
        <CallActive
          meetingId={meetingId}
          meetingName={meetingName}
          onLeave={handleLeave}
        />
      )}

      {show === "ended" && <CallEnded meetingName={meetingName} />}
    </StreamTheme>
  );
};