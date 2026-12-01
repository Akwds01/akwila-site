// ═══════════════════════════════════════════
//  FITUR: .brat — teks → stiker brat
//  Pola referensi: /tmp/vynaa/plugins/sticker/brat.js (API vtech)
//  Contoh: .brat halo dunia
// ═══════════════════════════════════════════
import axios from "axios";
import bu from "../../lib/sticker.js";
import { getSticker } from "/root/wa-audiosticker/features/sticker-settings.js";

const API_KEY = global.vtech || "";

async function fetchMedia(url) {
    const res = await axios.get(url, {
        responseType: "arraybuffer",
        timeout: 60000,
        headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 10)" },
    });
    return Buffer.from(res.data);
}

const handler = async (m, { conn, text }) => {
    try {
        await m.react("⏳");
        const t = (text || "").trim();
        if (!t) {
            await m.react("❌");
            return m.reply("Format salah\nContoh:\n.brat halo dunia");
        }

        const response = await axios.get("https://api.vtech.biz.id/api/brat", {
            params: { apikey: API_KEY, text: t.slice(0, 120) },
            timeout: 60000,
            headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 10)" },
        });

        const result = response?.data;
        if (!result || result.status !== true) {
            throw new Error(result?.msg || result?.message || "API gagal memproses");
        }
        if (!result.data?.url) throw new Error("URL gambar tidak ditemukan");

        const buffer = await fetchMedia(String(result.data.url).trim());
        if (!buffer.length) throw new Error("Gagal download gambar brat");

        const st = getSticker();
        const stiker = await bu.writeExif({ data: buffer, mimetype: "image/png", ext: "png" }, { packName: st.pack, packPublish: st.author });
        await conn.sendMessage(m.chat, { sticker: stiker }, { quoted: m });
        await m.react("✅");
    } catch (e) {
        console.error("[BRAT Error]:", e?.response?.data || e.message);
        await m.react("❌");
        m.reply("❌ Gagal bikin brat: " + (e.message || e));
    }
};

handler.help = ["brat <teks>"];
handler.tags = ["sticker"];
handler.command = /^brat$/i;
handler.limit = false;

export default handler;
