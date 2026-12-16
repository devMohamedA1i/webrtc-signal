export interface SessionDescriptionLike {
  type: 'offer' | 'answer' | 'rollback';
  sdp: string;
}

export type SignalingState = 'stable' | 'have-local-offer' | 'have-remote-offer' | 'closed';

export interface IceCandidateLike {
  candidate: string;
  sdpMid?: string;
}

export class PeerSession {
  state: SignalingState = 'stable';
  localDescription: SessionDescriptionLike | null = null;
  remoteDescription: SessionDescriptionLike | null = null;
  readonly appliedIce: IceCandidateLike[] = [];
  private offerCounter = 0;

  constructor(
    public readonly peerId: string,
    private polite = false,
  ) {}

  isPolite(): boolean {
    return this.polite;
  }

  makeOffer(): SessionDescriptionLike {
    if (this.state !== 'stable') {
      throw new Error(`cannot make offer in state ${this.state}`);
    }
    this.offerCounter += 1;
    const offer: SessionDescriptionLike = {
      type: 'offer',
      sdp: `offer:${this.peerId}:${this.offerCounter}`,
    };
    this.localDescription = offer;
    this.state = 'have-local-offer';
    return offer;
  }

  receiveOffer(offer: SessionDescriptionLike): 'applied' | 'ignored-glare' {
    if (this.state === 'have-local-offer') {
      // Glare: both sides offered simultaneously.
      if (!this.polite) return 'ignored-glare';
      this.rollback();
    }
    if (this.state !== 'stable') {
      throw new Error(`cannot accept offer in state ${this.state}`);
    }
    this.remoteDescription = offer;
    this.state = 'have-remote-offer';
    return 'applied';
  }

  makeAnswer(): SessionDescriptionLike {
    if (this.state !== 'have-remote-offer') {
      throw new Error(`cannot answer in state ${this.state}`);
    }
    const answer: SessionDescriptionLike = {
      type: 'answer',
      sdp: `answer:${this.peerId}:for:${this.remoteDescription!.sdp}`,
    };
    this.localDescription = answer;
    this.state = 'stable';
    return answer;
  }

  receiveAnswer(answer: SessionDescriptionLike): void {
    if (this.state !== 'have-local-offer') {
      throw new Error(`cannot accept answer in state ${this.state}`);
    }
    this.remoteDescription = answer;
    this.state = 'stable';
  }

  rollback(): void {
    if (this.state === 'have-local-offer' || this.state === 'have-remote-offer') {
      this.localDescription = null;
      this.state = 'stable';
    }
  }

  receiveIce(candidate: IceCandidateLike): void {
    if (candidate.candidate) this.appliedIce.push(candidate);
  }

  close(): void {
    this.state = 'closed';
  }
}

export function resolveGlare(a: PeerSession, b: PeerSession): { offerer: PeerSession; answerer: PeerSession } {
  const offerer = a.isPolite() && !b.isPolite() ? b : a.isPolite() ? a : a;
  const impolite = a.isPolite() ? b : a;
  const polite = a.isPolite() ? a : b;
  void offerer;
  return { offerer: impolite, answerer: polite };
}
