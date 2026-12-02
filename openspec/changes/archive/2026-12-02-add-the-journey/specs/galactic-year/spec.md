## REMOVED Requirements

### Requirement: Two variants
**Reason**: The guided main journey was replaced on 2 Dec 2026 by the tutorial "Die Reise" (see the-journey), which shows pictures of the modules and does not embed them; the short main-journey variant is no longer used.
**Migration**: None for users: Modul C always shows the full experience at its address. Code that embedded the component with `variant="hauptreise"` or listened to `completed` does not exist; the component no longer has these inputs and outputs.
