# Himbing releases

## 0.2.0 · Staging

- Filter the register by garden, zoom in on the illustrated map and follow a route from either gate. Officers can filter the register and review corrections alongside it.
- Added a responsive access directory with a history of administrative decisions, PWA shortcuts, installation guidance and an offline retry screen.

- Added registration, sign-in, single-use recovery codes, approval of access requests and session revocation.
- Added a Pages Functions API backed by D1 and a matching local SQLite runtime. Shared evaluation is now the default.
- Visitors can save plots and send private correction requests. Officers handle the Gardens office. Unpublished plots stay outside public results.
- Start with a fresh database and archive previous key-based trials. See the operator guide.

## 0.1.0

Find a burial plot by name and follow the last few steps from a cemetery gate.

The first release includes Find a grave, Saved places, Office, a local offline demo and an optional Node 24 shared evaluation server. Read the [operator guide](docs/OPERATIONS.md) before using shared mode.

The two gate coordinates are illustrative. GPS only suggests the nearest sample entrance within 600 metres with reported accuracy of 100 metres or better. The route starts at the gate. Field navigation requires surveyed coordinates, verified paths, accessibility information, a publication policy and an authorized municipal register.
