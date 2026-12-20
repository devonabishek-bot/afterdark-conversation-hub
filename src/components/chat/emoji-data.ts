export interface EmojiGroup {
  name: string;
  emoji: string[];
}

const group = (name: string, list: string): EmojiGroup => ({ name, emoji: list.split(" ") });

export const EMOJI_GROUPS: EmojiGroup[] = [
  group(
    "Smileys & People",
    "😀 😃 😄 😁 😆 🥹 😅 😂 🤣 🥲 ☺️ 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😝 😜 🤪 🤨 🧐 🤓 😎 🥸 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 ☹️ 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🫣 🤭 🤫 🤥 😶 😐 😑 😬 🙄 😯 😦 😧 😮 😲 🥱 😴 🤤 😪 😵 🤐 🥴 🤢 🤮 🤧 😷 🤒 🤕 🤑 🤠 😈 👿 💩 👻 💀 👽 🤖 🙈 🙉 🙊 👋 🤚 ✋ 👌 🤌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 👍 👎 ✊ 👊 👏 🙌 🤝 🙏 💪 👀 🧠 👶 👦 👧 👨 👩 👴 👵",
  ),
  group(
    "Hearts & Symbols",
    "❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❤️‍🔥 💕 💞 💓 💗 💖 💘 💝 💯 ✨ ⭐ 🌟 💫 🔥 💥 💢 💤 ✅ ❌ ❗ ❓ ⚠️ 🚫 🔴 🟢 🔵 ⚪ ⚫",
  ),
  group(
    "Animals & Nature",
    "🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🐤 🦆 🦉 🐴 🦄 🐝 🦋 🐌 🐞 🐢 🐍 🐙 🐠 🐬 🐳 🐘 🌵 🌴 🌱 🍀 🌹 🌻 🌼 🌸 🌙 ☀️ ⛅ ☁️ 🌧️ ⚡ ❄️ 🌈 🌊",
  ),
  group(
    "Food & Drink",
    "🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🍒 🍑 🥭 🍍 🥥 🥑 🍅 🌶️ 🌽 🥕 🍞 🧀 🍳 🍔 🍟 🍕 🌭 🌮 🍝 🍜 🍛 🍚 🍣 🍤 🍦 🍰 🎂 🍫 🍬 🍩 🍪 ☕ 🍵 🥤 🧃 🍺 🥂",
  ),
  group(
    "Activities",
    "⚽ 🏀 🏈 ⚾ 🎾 🏐 🏏 🏓 🏸 🥊 🎯 🎮 🎲 🎧 🎤 🎸 🎹 🥁 🎬 🎨 🎉 🎊 🎁 🎈 🏆 🥇 🏅",
  ),
  group(
    "Travel & Objects",
    "🚗 🚕 🚌 🏍️ 🚲 ✈️ 🚀 🚂 ⛵ 🏠 🏢 🏖️ ⛰️ 🗺️ 📱 💻 ⌚ 📷 💡 🔦 🔑 🔒 📚 ✏️ 📌 📎 ✂️ 💰 💳 🛒 ⏰ 📅 💊 🧸",
  ),
];
