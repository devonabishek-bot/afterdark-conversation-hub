# Afterdark Conversation Hub

Redesign this dark-mode WhatsApp-style chat UI in React + Tailwind CSS so it looks ultra-clean, crisp, and modern—closely matching WhatsApp Dark Mode on both mobile and desktop.



Important: Build the UI ONLY using clean TypeScript props and callback handlers (no backend logic, no API calls, no fake databases, no mock login flows).



Design & Layout:

- Colors: chat list `#111b21`, header/input `#202c33`, chat canvas `#0b141a` (subtle dark doodle pattern), incoming bubble `#202c33`, outgoing bubble `#005c4b`, accent `#00a884`, primary text `#e9edef`, secondary `#8696a0`.

- Desktop: 2-column split (chat list sidebar + active chat thread). Mobile: single-column with a smooth Back arrow.

- Header: circular avatar (initial fallback), contact name, phone number + subtle `Offline` dot, and a compact `Seen: OFF` pill. No Video/Voice call buttons, no Communities/Channels/Meta AI.

- Chat Bubbles: clean corner tails, proper timestamp alignment (including `.webp` stickers rendered without a heavy box and a subtle dark pill behind the sticker timestamp), `(edited)` and `(deleted)` micro-badges, quoted reply preview inside bubbles, and emoji reaction pills underneath.

- Input Bar: `+` attachment button, rounded pill text input, send button (no voice-note mic icon unless wired), and a sleek quoted-reply preview bar above the input with an `×` cancel button.

- Include props/handlers for: `chats`, `activeChatId`, `messages`, `onSendMessage`, `onSendMedia`, `onReply`, `onReact`, `onEditMessage`, `onDeleteMessage`, `onSearchContacts`, and `onStartNewChat`.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/df1800f3-ab07-51bf-bb19-258118df334f).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
