import { useParams } from "react-router-dom";
import {
    JoinRoomModal,
    NotFoundRoom,
    RoomCode,
    RoomInviteToast,
    Video,
    VideoCallActions,
} from "./components";
import { LoaderCircle } from "lucide-react";
import { ANIMATIONS } from "@/constants/animations.constants";
import useRoomPage from "./hooks/useRoomPage";
import "./styles.css";

const INVITE_TOAST_SECONDS = 8;

const RoomPage = () => {
    const { code } = useParams<{ code: string }>();

    const {
        participants,
        localStream,
        userName,
        roomNotFound,
        renderJoinModal,
        showRoomCode,
        isLoading,
        hasJoined,
        displayedParticipantCount,
        openInviteToast,
        localMedia,
        toggleMedia,
        endCall,
        handleReady,
        closeInviteToast,
    } = useRoomPage(code);

    return (
        <div
            className={`h-screen relative flex flex-col overflow-clip
            bg-[linear-gradient(-45deg,#ee7752,#e73c7e,#23a6d5,#23d5ab)]
            bg-size-[400%_400%]
            ${ANIMATIONS.gradient}`}
        >
            {showRoomCode && <RoomCode code={code!} />}

            {renderJoinModal && <JoinRoomModal onReady={handleReady} />}

            {hasJoined && (
                <RoomInviteToast
                    open={openInviteToast}
                    onClose={closeInviteToast}
                    seconds={INVITE_TOAST_SECONDS}
                />
            )}

            <div
                className="flex flex-1 flex-col gap-1 items-center min-h-0 
                p-1 sm:p-3"
            >
                {roomNotFound && <NotFoundRoom />}

                {isLoading && (
                    <div className="flex flex-col items-center justify-center gap-1 h-full">
                        <LoaderCircle className="h-16 w-16 animate-spin text-white" />
                        <h2 className="text-white text-xl">
                            Загрузка комнаты...
                        </h2>
                    </div>
                )}
                <div
                    className="video-grid"
                    data-count={displayedParticipantCount}
                >
                    {localStream.current && (
                        <Video
                            participant={{
                                name: userName,
                                audio: localMedia.audio,
                                video: localMedia.video,
                                stream: localStream.current,
                            }}
                            muted
                            mirrored
                        />
                    )}
                    {participants.map((p) => (
                        <Video
                            key={p.peerId}
                            participant={p}
                            mirrored
                        />
                    ))}
                </div>
                {hasJoined && (
                    <VideoCallActions
                        localMedia={localMedia}
                        onToggleMedia={toggleMedia}
                        onEndCall={endCall}
                    />
                )}
            </div>
        </div>
    );
};

export default RoomPage;
