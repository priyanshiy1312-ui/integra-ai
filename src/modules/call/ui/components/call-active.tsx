"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { MessageSquare, X } from "lucide-react";
import { CallControls, SpeakerLayout } from "@stream-io/video-react-sdk";
import { ChatProvider } from "@/modules/meetings/ui/components/chat-provider";

interface Props {
  onLeave: () => Promise<void>;
  meetingName: string;
  meetingId: string;
}

export const CallActive = ({ onLeave, meetingName, meetingId }: Props) => {
  const router = useRouter();
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  const handleNavigation = async () => {
    if (!window.confirm("Are you sure you want to leave this meeting?")) {
      return;
    }

    try {
      await onLeave();
      router.push("/");
    } catch (error) {
      console.error("Failed to leave meeting:", error);
    }
  };

  return (
    <div className="relative flex h-full min-h-0 flex-col justify-between gap-4 p-4 text-white">
      <div className="flex min-w-0 items-center justify-between gap-3 rounded-full bg-[#101213] p-4">
        <div className="flex min-w-0 items-center gap-4">
          <button
            type="button"
            onClick={handleNavigation}
            aria-label="Leave meeting and return home"
            className="flex shrink-0 items-center justify-center rounded-full bg-white/10 p-1"
          >
            <Image src="/logo.svg" width={22} height={22} alt="Logo" />
          </button>
          <h4
            title={meetingName}
            className="min-w-0 flex-1 truncate text-base"
          >
            {meetingName}
          </h4>
        </div>

        <button
          type="button"
          onClick={() => setChatOpen((open) => !open)}
          aria-label={chatOpen ? "Close chat" : "Open chat"}
          aria-expanded={chatOpen}
          className="flex shrink-0 items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm hover:bg-white/20"
        >
          <MessageSquare className="size-4" />
          <span className="hidden sm:inline">Chat</span>
        </button>
      </div>

      <div className="min-h-0 flex-1">
        <SpeakerLayout />
      </div>

      <div className="rounded-full bg-[#101213] px-4">
        <CallControls onLeave={onLeave} />
      </div>

      {chatOpen && (
        <>
          <button
            type="button"
            aria-label="Close chat panel"
            onClick={() => setChatOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 sm:hidden"
          />

          <aside className="fixed inset-x-0 bottom-0 z-50 flex h-[80dvh] w-full flex-col rounded-t-2xl border-t bg-white text-foreground shadow-2xl sm:inset-y-0 sm:left-auto sm:right-0 sm:h-full sm:w-[420px] sm:rounded-none sm:border-l sm:border-t-0">
            <div className="flex shrink-0 items-center justify-between border-b px-4 py-3">
              <div>
                <h2 className="font-semibold">Meeting chat</h2>
                <p className="text-xs text-muted-foreground">
                  Chat with participants and your AI assistant
                </p>
              </div>

              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close chat"
                className="rounded-full p-2 hover:bg-muted"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-3">
              <ChatProvider meetingId={meetingId} meetingName={meetingName} />
            </div>
          </aside>
        </>
      )}
    </div>
  );
};