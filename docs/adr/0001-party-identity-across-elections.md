# Party identity across Elections is a hand-kept, conservative link table

The Election Commission reissues every Party symbol code each Election (Congress was `1` in 2079 and `2583` in 2082), so codes cannot link a Party across years. We link two Elections' parties only when the party stands under the same registered name and the same Party symbol picture, and keep those links by hand in `src/domain/parties.ts`, keyed by `(year, symbol code)`. When continuity is in doubt the parties stay separate: a missing link only hides a trend, while a wrong link would show false data.

## Consequences

- A party that absorbs others but keeps its name and symbol continues (RSP absorbed Bibeksheel Sajha; JSP Nepal absorbed LSP). The Commission describes RSP's symbol as "bell in a circle" in 2079 and "bell" in 2082; the merger agreements state the bell was kept, so it is linked. Ujyalo Nepal, despite reported merger talks, stood separately in 2082 and is its own Party. A merger under a new name or symbol is a new Party, so the Maoist Centre Joint symbol and Unified Socialist end in 2079 and the Nepali Communist Party starts in 2082. Their seats do not show as a "swing".
- A party that changed only its symbol (Rastriya Janamukti: house → handshake) is deliberately left unlinked.
- Joint symbols (एकल चिन्ह) are a Party for one Election only. Independents are grouped for display but never continue.
- Each new Election needs its symbol codes added to the table; unlisted parties still render, just without a link or a distinct colour.

## Considered Options

- **Match by party name.** Rejected: the same party appears under abbreviated and full names (UML's FPTP vs PR rows), and merged parties reuse similar names.
- **Treat every party in every Election as new.** Rejected: it hides real continuity (Congress, UML, RSP) that the atlas exists to show.
