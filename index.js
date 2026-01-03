import { Bot, InlineKeyboard } from "grammy";
import { voice } from "@grammyjs/voice";
import ytdl from "ytdl-core";
import QRCode from "qrcode";
import fs from "fs";

// ===== Bot Setup =====
const bot = new Bot(process.env.BOT_TOKEN);

// Attach voice module
voice(bot);

// ===== Stylish Fonts =====
const BOT_NAME = "˹ 𝐀𝐐𝐔𝐀 ꭙ 𝐌ᴜsɪᴄ ˼";

// ===== /start Command =====
bot.command("start", async (ctx) => {
  const keyboard = new InlineKeyboard()
    .url("SUPPORT", "https://t.me/AQUAxMUSIC")
    .url("UPDATES", "https://t.me/AQUAxMUSIC_UPDATES")
    .text("FOUNDER / OWNER", "owner_info")
    .url("DM OWNER", "https://t.me/ENDLES_ERA");

  await ctx.reply(
    `❖ ${BOT_NAME} is online!\n❖ 24x7 run | Best sound quality | No ads\n❖ Click on help for commands`,
    { reply_markup: keyboard }
  );
});

// ===== Owner Info Callback =====
bot.callbackQuery("owner_info", async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.reply(
    `👤 Owner Info:\nName: THEGAMERADEPT\nUsername: @ENDLES_ERA\nTelegram ID: 6245574035`
  );
});

// ===== /id Command =====
bot.command("id", async (ctx) => {
  const chat = ctx.chat;
  const user = ctx.from;
  await ctx.reply(
    `❖ [ᴍᴇssᴀɢᴇ ɪᴅ:]() ${ctx.message.message_id}\n❖ ʏᴏᴜʀ ɪᴅ: ${user.id}\n❖ ᴄʜᴀᴛ ɪᴅ: ${chat.id}`
  );
});

// ===== /qr Command =====
bot.command("qr", async (ctx) => {
  const text = ctx.message.text.split(" ").slice(1).join(" ");
  if (!text) return ctx.reply("Please provide text or URL to generate QR!");
  await ctx.reply("Pʀᴏsᴇsɪɴɢ.. 🪄");

  const qrPath = `./qr-${Date.now()}.png`;
  await QRCode.toFile(qrPath, text);
  await ctx.replyWithPhoto({ source: fs.createReadStream(qrPath) });
  fs.unlinkSync(qrPath);
});

// ===== Music Commands =====
const queues = new Map(); // chat_id => song queue

bot.command("play", async (ctx) => {
  const query = ctx.message.text.split(" ").slice(1).join(" ");
  if (!query) return ctx.reply("Please provide a YouTube URL or song name!");

  // Download audio via ytdl
  const info = await ytdl.getInfo(query);
  const format = ytdl.chooseFormat(info.formats, { quality: "highestaudio" });
  const filePath = `./${info.videoDetails.videoId}.mp3`;
  ytdl(query, { filter: "audioonly" }).pipe(fs.createWriteStream(filePath));

  // Join VC and play (simplified)
  await ctx.reply(
    `❖ ${BOT_NAME} is streaming ⏤͟͞●\n❍ ᴛɪᴛʟє ➥ ${info.videoDetails.title}\n❍ ᴛɪϻє ➥ ${info.videoDetails.lengthSeconds}s\n❍ ʙʏ ➥ ${ctx.from.first_name}\n❖ ϻᴧᴅє ʙʏ ➛ THEGAMERADEPT`
  );
});

// /pause, /resume, /stop can be implemented with @grammyjs/voice methods

// ===== Admin Commands Example =====
bot.command("kick", async (ctx) => {
  const member = ctx.message.reply_to_message?.from?.id;
  if (!member) return ctx.reply("Reply to the user you want to kick!");
  const admins = await ctx.getChatAdministrators();
  const isAdmin = admins.some((a) => a.user.id === ctx.from.id);
  if (!isAdmin) return ctx.reply("Only admins can use this command!");
  await ctx.kickChatMember(member);
  await ctx.reply("User has been kicked ✅");
});

// ===== Error Handling =====
bot.catch((err) => console.error("Bot error:", err));

// ===== Start Bot =====
bot.start();
