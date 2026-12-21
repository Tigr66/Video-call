import type { VideoParticipant } from "@/types/room/room-ws.types";
import { MicOff } from "lucide-react";

interface VideoProps {
    participant: VideoParticipant;
    muted?: boolean;
    mirrored?: boolean;
}

const Video = ({
    participant,
    muted = false,
    mirrored = false,
}: VideoProps) => {
    const { name, audio, video, stream } = participant;

    const isVideoEnabled = video && stream;

    return (
        <div className="relative h-full w-full min-h-0 min-w-0 bg-black overflow-hidden rounded-xl">
            {isVideoEnabled ? (
                <video
                    autoPlay
                    playsInline
                    muted={muted}
                    ref={(video) => {
                        if (video) {
                            video.srcObject = stream;
                        }
                    }}
                    className={`h-full w-full object-contain ${
                        mirrored ? "-scale-x-100" : ""
                    }`}
                />
            ) : (
                <img
                    src="/images/video-placeholder.png"
                    alt="Нет видеопотока"
                    draggable={false}
                    className="h-full w-full object-contain select-none"
                />
            )}
            <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
                <span className="flex h-8 items-center rounded-md bg-black/60 px-2.5 text-sm font-medium text-white">
                    {name}
                </span>

                {!audio && (
                    <span
                        title="Микрофон выключен"
                        className="flex h-8 w-8 items-center justify-center rounded-md bg-black/60 text-white"
                    >
                        <MicOff size={16} />
                    </span>
                )}
            </div>
        </div>
    );
};

export default Video;
