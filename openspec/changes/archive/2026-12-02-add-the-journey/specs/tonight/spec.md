## REMOVED Requirements

### Requirement: Two variants
**Reason**: The guided main journey was replaced on 2 Dec 2026 by the tutorial "Die Reise" (see the-journey), whose last card only points to "Heute Nacht"; the short variant for its act 6 is no longer used.
**Migration**: None for users: "Heute Nacht" always shows the full experience at its address. Code that embedded the component with `variant="hauptreise"` or listened to `completed` does not exist; the component no longer has these inputs and outputs.
