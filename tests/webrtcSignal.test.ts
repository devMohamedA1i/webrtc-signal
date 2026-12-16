import { describe, expect, it } from 'vitest';
import { PeerSession } from '../src/webrtcSignal';

describe('webrtc signaling', () => {
  it('completes a normal offer/answer exchange', () => {
    const a = new PeerSession('a');
    const b = new PeerSession('b', true);
    const offer = a.makeOffer();
    expect(b.receiveOffer(offer)).toBe('applied');
    const answer = b.makeAnswer();
    a.receiveAnswer(answer);
    expect(a.state).toBe('stable');
    expect(b.state).toBe('stable');
  });

  it('resolves glare via the polite peer rollback', () => {
    const polite = new PeerSession('polite', true);
    const impolite = new PeerSession('impolite', false);
    const politeOffer = polite.makeOffer();
    const impoliteOffer = impolite.makeOffer();
    // Impolite peer ignores the colliding offer; polite peer rolls back.
    expect(impolite.receiveOffer(politeOffer)).toBe('ignored-glare');
    expect(polite.receiveOffer(impoliteOffer)).toBe('applied');
    expect(polite.state).toBe('have-remote-offer');
    const answer = polite.makeAnswer();
    impolite.receiveAnswer(answer);
    expect(impolite.state).toBe('stable');
    expect(polite.state).toBe('stable');
  });
});
