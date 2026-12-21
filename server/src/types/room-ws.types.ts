import WebSocket from "ws";
import { RoomForwardMessage } from "./room-ws-messages.types";

export interface JoinRoomParams {
    code: string;
    peerId: string;
    name: string;
    ws: WebSocket;
}

export interface LeaveRoomParams {
    code: string;
    peerId: string;
}

export interface HandleMessageParams {
    code: string;
    peerId: string;
    ws: WebSocket;
    msg: WebSocket.RawData;
}

export interface ForwardPeerMessageParams {
    code: string;
    fromPeerId: string;
    data: RoomForwardMessage;
}

export interface MediaStateMessageParams {
    code: string;
    peerId: string;
    video: boolean;
    audio: boolean;
}
