import WebSocket from "ws";
import { Request } from "express";
import {
    Participant,
    RoomIncomingMessage,
    RoomOutgoingMessage,
} from "../types/room-ws-messages.types";
import { BaseWsService } from "./base-ws.service";
import { RoomService } from "./room.service";
import { nanoid } from "nanoid";
import {
    ForwardPeerMessageParams,
    HandleMessageParams,
    JoinRoomParams,
    LeaveRoomParams,
    MediaStateMessageParams,
} from "../types/room-ws.types";

export class RoomWsService extends BaseWsService {
    private roomService: RoomService;
    private rooms = new Map<string, Map<string, Participant>>();

    constructor() {
        super();
        this.roomService = new RoomService();
    }

    initRoom() {
        return async (ws: WebSocket, req: Request) => {
            try {
                const { code } = req.params;

                if (typeof code !== "string") {
                    this.sendError(ws, "Код должен быть строкой");
                    ws.close();
                    return;
                }

                const roomPromise = this.roomService.getRoomByCode(code);

                const peerId = nanoid(32);

                ws.on("message", async (msg) => {
                    const room = await roomPromise;

                    if (!room || ws.readyState !== WebSocket.OPEN) return;

                    await this.handleIncomingMessage({
                        code,
                        peerId,
                        ws,
                        msg,
                    });
                });

                const room = await roomPromise;

                if (!room) {
                    this.sendError(ws, "Комната не найдена");
                    ws.close();
                    return;
                }

                ws.on("error", (e) => {
                    console.error(e);
                });

                ws.on("close", async () => {
                    await this.leaveRoom({ code, peerId });
                });
            } catch (e) {
                console.error(e);
                this.sendError(ws, "Внутренняя ошибка сервера");
                ws.close();
            }
        };
    }

    private async joinRoom(params: JoinRoomParams) {
        const { code, peerId, name, ws } = params;

        let participants = this.getParticipants(code);

        if (!participants) {
            participants = new Map<string, Participant>();
            this.rooms.set(code, participants);

            await this.roomService.activateRoomByCode(code);
        }

        if (participants.has(peerId)) return;

        if (participants.size >= 4) {
            this.sendError(ws, "Комната заполнена. Максимум 4 участника");
            ws.close();
            return;
        }

        this.sendToAllParticipants(participants, {
            type: "new_participant",
            peerId,
            name,
        });

        const existingParticipants = [...participants.values()].map((p) => ({
            peerId: p.peerId,
            name: p.name,
            video: p.video,
            audio: p.audio,
        }));

        const participant: Participant = {
            peerId,
            name,
            ws,
            video: true,
            audio: true,
        };

        participants.set(peerId, participant);

        this.sendToParticipant(participant, {
            type: "existing_participants",
            participants: existingParticipants,
        });
    }

    private async leaveRoom(params: LeaveRoomParams) {
        const { code, peerId } = params;

        const participants = this.getParticipants(code);

        if (!participants) return;

        const participant = participants.get(peerId);

        if (!participant) return;

        participants.delete(peerId);

        this.sendToAllParticipants(participants, {
            type: "participant_left",
            peerId,
            name: participant.name,
        });

        if (participants.size === 0) {
            this.rooms.delete(code);

            await this.roomService.deactivateRoomByCode(code);
        }
    }

    private async handleIncomingMessage(params: HandleMessageParams) {
        const { code, peerId, ws, msg } = params;

        try {
            const data: RoomIncomingMessage = JSON.parse(msg.toString());

            switch (data.type) {
                case "join":
                    await this.joinRoom({ code, peerId, name: data.name, ws });
                    break;

                case "media_state":
                    if (!this.isParticipant(code, peerId)) return;
                    this.handleMediaState({
                        code,
                        peerId,
                        video: data.video,
                        audio: data.audio,
                    });
                    break;

                case "offer":
                case "answer":
                case "ice_candidate":
                    if (!this.isParticipant(code, peerId)) return;

                    this.forwardPeerMessage({
                        code,
                        fromPeerId: peerId,
                        data,
                    });
                    break;
            }
        } catch (e) {
            console.error("Ошибка:", e);
            if (ws.readyState === WebSocket.OPEN) {
                this.sendError(ws, "Не удалось обработать сообщение");
            }
        }
    }

    private forwardPeerMessage(params: ForwardPeerMessageParams) {
        const { code, fromPeerId, data } = params;

        const participants = this.getParticipants(code);

        if (!participants) return;

        const participant = participants.get(data.targetPeerId);

        if (!participant) return;

        let message: RoomOutgoingMessage;

        switch (data.type) {
            case "offer":
                message = {
                    type: "offer",
                    fromPeerId,
                    offer: data.offer,
                };
                break;

            case "answer":
                message = {
                    type: "answer",
                    fromPeerId,
                    answer: data.answer,
                };
                break;

            case "ice_candidate":
                message = {
                    type: "ice_candidate",
                    fromPeerId,
                    candidate: data.candidate,
                };
                break;
        }

        this.sendToParticipant(participant, message);
    }

    private handleMediaState(params: MediaStateMessageParams) {
        const { code, audio, video, peerId } = params;

        const participants = this.getParticipants(code);

        if (!participants) return;

        const participant = participants.get(peerId);

        if (!participant) return;

        participant.video = video;
        participant.audio = audio;

        this.sendToAllParticipants(participants, {
            type: "media_state",
            audio,
            video,
            peerId,
        });
    }

    private sendToParticipant(
        participant: Participant,
        message: RoomOutgoingMessage,
    ) {
        if (participant.ws.readyState !== WebSocket.OPEN) return;

        participant.ws.send(JSON.stringify(message));
    }

    private sendToAllParticipants(
        participants: Map<string, Participant>,
        message: RoomOutgoingMessage,
    ) {
        participants.forEach((p) => this.sendToParticipant(p, message));
    }

    private getParticipants(code: string) {
        return this.rooms.get(code);
    }

    private isParticipant(code: string, peerId: string) {
        return this.getParticipants(code)?.has(peerId) ?? false;
    }
}
