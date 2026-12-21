import type { LocalMedia, MediaType } from "@/types/room/room-state.types";
import { PhoneOff, Video, VideoOff, Mic, MicOff } from "lucide-react";

interface VideoCallActionsProps {
    localMedia: LocalMedia;
    onEndCall: () => void;
    onToggleMedia: (mediaType: MediaType) => void;
}

const VideoCallActions = ({
    localMedia,
    onEndCall,
    onToggleMedia,
}: VideoCallActionsProps) => {
    const mediaButtons = [
        {
            type: "audio" as const,
            enabled: localMedia.audio,
            icon: localMedia.audio ? Mic : MicOff,
            title: localMedia.audio
                ? "Выключить микрофон"
                : "Включить микрофон",
        },
        {
            type: "video" as const,
            enabled: localMedia.video,
            icon: localMedia.video ? Video : VideoOff,
            title: localMedia.video ? "Выключить камеру" : "Включить камеру",
        },
    ];

    return (
        <div className="flex items-center justify-center gap-4">
            {mediaButtons.map(({ type, enabled, icon: Icon, title }) => (
                <button
                    key={type}
                    onClick={() => onToggleMedia(type)}
                    title={title}
                    className={`w-16 flex items-center justify-center cursor-pointer rounded-full p-3 shadow-lg transition-colors ${
                        enabled
                            ? "bg-gray-700 hover:bg-gray-600"
                            : "bg-blue-800 hover:bg-blue-700"
                    }`}
                >
                    <Icon size={22} className="text-white" />
                </button>
            ))}

            <button
                onClick={onEndCall}
                title="Завершить звонок"
                className="w-24 flex items-center justify-center cursor-pointer rounded-full bg-red-600 p-3 shadow-lg transition-colors hover:bg-red-700"
            >
                <PhoneOff size={22} className="text-white" />
            </button>
        </div>
    );
};

export default VideoCallActions;
