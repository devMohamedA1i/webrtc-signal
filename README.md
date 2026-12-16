# rt-webrtc-signal

Transport-agnostic WebRTC SDP/ICE signaling state machine implementing polite-peer glare resolution. Built with TypeScript for realtime sync, state machines, and presence, it runs locally in the browser and its test suite is fully testable offline.

## Problem

Perfect negotiation hinges on glare: both peers offering at once. This session machine implements the polite-peer rollback rule deterministically.

## Quickstart

1. Install:

```bash
npm install
```

2. Use it:

```ts
import { PeerSession } from 'rt-webrtc-signal';

const peer = new PeerSession('alice', true);
const offer = peer.makeOffer();
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

States mirror RTCSignalingState (stable/have-local-offer/have-remote-offer/closed). On glare the impolite peer ignores the remote offer while the polite peer rolls back its own and accepts. ICE candidates queue into `appliedIce` for trickle application.

## Usage

```ts
import { PeerSession } from 'rt-webrtc-signal';

const peer = new PeerSession('bob');
peer.receiveIce({ candidate: 'candidate:1' });
```

## License

Apache-2.0. See [LICENSE](LICENSE).
