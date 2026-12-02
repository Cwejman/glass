// A message as bytes, for carriers that know nothing of ports: a Unix socket, which
// delivers a stream and so needs each frame's length to cut it again, and a WebSocket,
// which delivers whole messages.

import type { Message } from "./wire.ts";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

// Frame layout, every length a uint32: the frame's length, the head's length, the head
// as JSON, the number of byte arrays, then each array's length and bytes.
export function frame({ head, bytes, ports }: Message): Uint8Array {
  if (ports.length) throw new Error("a port cannot travel over a socket");

  const said = encoder.encode(JSON.stringify(head));
  const length = 8 + said.length + bytes.reduce((sum, each) => sum + 4 + each.length, 0);
  const framed = new Uint8Array(4 + length);
  const view = new DataView(framed.buffer);
  let at = 0;

  function count(n: number) {
    view.setUint32(at, n);
    at += 4;
  }

  function put(part: Uint8Array) {
    framed.set(part, at);
    at += part.length;
  }

  count(length);
  count(said.length);
  put(said);
  count(bytes.length);

  for (const each of bytes) {
    count(each.length);
    put(each);
  }

  return framed;
}

export function unframe(body: Uint8Array): Message {
  const view = new DataView(body.buffer, body.byteOffset, body.byteLength);
  let at = 0;

  function count() {
    at += 4;
    return view.getUint32(at - 4);
  }

  function take(length: number) {
    at += length;
    return body.slice(at - length, at);
  }

  const head = JSON.parse(decoder.decode(take(count())));
  const bytes = Array.from({ length: count() }, () => take(count()));

  return { head, bytes, ports: [] };
}

// Reassembles frames from socket data, which arrives in chunks of any size.
export function unframing(arrived: (message: Message) => void) {
  let pending = new Uint8Array(0);

  return (piece: Uint8Array) => {
    const joined = new Uint8Array(pending.length + piece.length);
    joined.set(pending);
    joined.set(piece, pending.length);
    pending = joined;

    while (pending.length >= 4) {
      const length = new DataView(pending.buffer, pending.byteOffset).getUint32(0);
      if (pending.length < 4 + length) return;

      arrived(unframe(pending.subarray(4, 4 + length)));
      pending = pending.slice(4 + length);
    }
  };
}
