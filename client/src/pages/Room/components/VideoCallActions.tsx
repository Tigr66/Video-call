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
    return (
        <div className="flex items-center justify-center gap-4">
            <button
                onClick={() => onToggleMedia("audio")}
                title={
                    localMedia.audio
                        ? "Выключить микрофон"
                        : "Включить микрофон"
                }
                className={`flex items-center justify-center cursor-pointer rounded-full p-3 shadow-lg transition-colors ${
                    localMedia.audio
                        ? "bg-gray-700 hover:bg-gray-600"
                        : "bg-red-600 hover:bg-red-700"
                }`}
            >
                {localMedia.audio ? (
                    <Mic size={22} className="text-white" />
                ) : (
                    <MicOff size={22} className="text-white" />
                )}
            </button>

            <button
                onClick={() => onToggleMedia("video")}
                title={
                    localMedia.video ? "Выключить камеру" : "Включить камеру"
                }
                className={`flex items-center justify-center cursor-pointer rounded-full p-3 shadow-lg transition-colors ${
                    localMedia.video
                        ? "bg-gray-700 hover:bg-gray-600"
                        : "bg-red-600 hover:bg-red-700"
                }`}
            >
                {localMedia.video ? (
                    <Video size={22} className="text-white" />
                ) : (
                    <VideoOff size={22} className="text-white" />
                )}
            </button>

            <button
                onClick={onEndCall}
                title="Завершить звонок"
                className="flex items-center justify-center cursor-pointer rounded-full bg-red-600 p-3 shadow-lg transition-colors hover:bg-red-700"
            >
                <PhoneOff size={22} className="text-white" />
            </button>
        </div>
    );
};

export default VideoCallActions;
