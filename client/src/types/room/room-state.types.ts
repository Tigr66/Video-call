export interface IRoomState {
    isSending: boolean;
    isLoading: boolean;
}

export interface LocalMedia {
    video: boolean;
    audio: boolean;
}

export type MediaType = "video" | "audio";
