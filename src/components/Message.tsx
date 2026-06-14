import { cn } from "../utils/cn";
import type { ApiMessage } from "../types";

interface Props {
  message: ApiMessage;
  isOwn: boolean;
  showAvatar: boolean;
}

export function MessageBubble({ message, isOwn, showAvatar }: Props) {
  const time = new Date(message.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={cn(
        "flex gap-2 mb-1 animate-fade-in group",
        isOwn ? "flex-row-reverse" : "flex-row"
      )}
    >
      <div className="w-8 flex-shrink-0">
        {showAvatar ? (
          <div className="h-8 w-8 rounded-full bg-amber-100 ring-1 ring-white/50 flex items-center justify-center text-xs font-bold text-amber-700">
            {message.senderName[0]?.toUpperCase() || "?"}
          </div>
        ) : (
          <div className="w-8" />
        )}
      </div>

      <div
        className={cn(
          "max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
          isOwn
            ? "bg-amber-500 text-white rounded-br-md shadow-sm shadow-amber-200/50"
            : "bg-white text-stone-700 rounded-bl-md shadow-sm ring-1 ring-stone-200/60"
        )}
      >
        {!isOwn && showAvatar && (
          <p className="mb-0.5 text-xs font-semibold text-amber-600">
            {message.senderName}
          </p>
        )}
        <p className="whitespace-pre-wrap break-words">{message.text}</p>
        <p
          className={cn(
            "mt-1 text-right text-[10px] select-none",
            isOwn ? "text-amber-100" : "text-stone-400"
          )}
        >
          {time}
        </p>
      </div>
    </div>
  );
}
