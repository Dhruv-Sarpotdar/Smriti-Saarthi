SMRITISAATHI STITCH HOME UPDATE

This patch updates the existing React project with the Stitch-inspired patient Home screen and a new Games hub.

Files included:
- src/App.jsx
- src/App.css
- src/index.css

Integration:
1. Back up your current src/App.jsx, src/App.css and src/index.css.
2. Replace those three files with the versions in this patch.
3. From the project root run: npm install
4. Run: npm run dev

Existing game/admin components are preserved and the new Home/Games UI routes into them.
MemoryGame logic is not rewritten.

New patient routes added in App.jsx:
- games
- general-affairs

GeneralAffairs continues to use its existing component and logic.
