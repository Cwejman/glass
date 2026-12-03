// The wire over a WebSocket: how a page reaches a program running on a machine, the one
// connection a page may open to one. Each message is one frame, as frames.ts lays it out;
// a WebSocket keeps messages whole, so no frame is cut.
//
// webSocketChannel(url) is the page's end, opened at the first message it sends, what it
// sends held until the socket opens; served(socket) is the machine's, given each socket a host accepts. A page's
// end is handed on as its address, a ws:// URL, and whoever receives it opens it again
// (wire.ts); a connection the host accepted cannot be handed on.

import { frame, unframe } from "./frames.ts";
import { serveObject, type Channel, type Message } from "./wire.ts";

export function webSocketChannel(url: string): Channel {
  const { promise: closed, resolve } = Promise.withResolvers<void>();
  const waiting: Uint8Array[] = [];
  let socket: WebSocket | null = null;
  let listener: ((message: Message) => void) | null = null;
  let live = true;
  let handed = false;

  // The socket, opened at the first message sent: a channel only handed on never opens.
  function opened() {
    if (socket) return socket;
    socket = new WebSocket(url);
    socket.binaryType = "arraybuffer";
    socket.onopen = () => waiting.splice(0).forEach((bytes) => socket!.send(bytes));
    socket.onmessage = ({ data }) => listener?.(unframe(new Uint8Array(data as ArrayBuffer).subarray(4)));
    socket.onclose = end;
    socket.onerror = end;
    return socket;
  }

  function send(message: Message) {
    if (handed) throw new Error("it was handed on");
    if (!live) return;
    const bytes = frame(message);
    const open = opened();
    if (open.readyState === WebSocket.OPEN) open.send(bytes);
    else waiting.push(bytes);
  }

  function end() {
    if (!live) return;
    live = false;
    socket?.close();
    resolve();
  }

  function handOn() {
    live = false;
    handed = true;
    socket?.close();
    return { address: url };
  }

  return {
    send,
    receive: (next) => void (listener = next),
    close: end,
    closed,
    handOn,
    connect: webSocketChannel,
    another: () => webSocketChannel(url),
  };
}

// What a host needs of a socket it accepted.
export type Accepted = { send(bytes: Uint8Array): unknown; close(): void };

// The machine's end of a socket a host accepted: the channel, and what the host calls as
// the socket hears a message and as it closes.
export function served(socket: Accepted) {
  const { promise: closed, resolve } = Promise.withResolvers<void>();
  let listener: ((message: Message) => void) | null = null;
  let live = true;

  function end() {
    if (!live) return;
    live = false;
    resolve();
  }

  const channel: Channel = {
    send: (message) => void (live && socket.send(frame(message))),
    receive: (next) => void (listener = next),
    close() {
      if (live) socket.close();
      end();
    },
    closed,
    handOn: () => {
      throw new Error("a connection a host accepted cannot be handed on");
    },
  };

  return {
    channel,
    heard: (data: Uint8Array | ArrayBuffer | string) => {
      if (typeof data === "string") return;
      listener?.(unframe(new Uint8Array(data).subarray(4)));
    },
    ended: end,
  };
}

// What a host on Bun.serve gives as its websocket: each socket, upgraded with the object
// it is to serve as its data, serves it until it closes.
type Upgraded = Accepted & { data: { object: object; end?: ReturnType<typeof served> } };
export const servingSockets = {
  open(socket: Upgraded) {
    socket.data.end = served(socket);
    serveObject(socket.data.end.channel, socket.data.object);
  },
  message: (socket: Upgraded, data: Uint8Array | string) => socket.data.end?.heard(data),
  close: (socket: Upgraded) => socket.data.end?.ended(),
};
