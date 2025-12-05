import tmi from "tmi.js";
import WebSocket from "ws";

// === CONFIGURAÇÕES ===
const TWITCH_CHANNEL = "sapocharmoso"; // nome do canal da Twitch
const TWITCH_USERNAME = "SapoCharmoso"; // o bot pode ser sua própria conta
const TWITCH_OAUTH = "oauth:78ea3zbnlbm19c3i60jofvlpuxqnex"; // token gerado pelo Twitch Token Generator

const AVATAR_MAP = {
  "sapo normal": "defaultFrog",
  "sapo vampiro": "vampireFrog",
  "sapo valorant": "valorantFrog",
  "sapo hollow knight": "knightFrog",
  "sapo paiaço": "clownFrog",
  "sapo doente": "sickFrog",
};

// === CONEXÃO COM VEADOTUBE ===
const ws = new WebSocket("ws://127.0.0.1:51785?n=Script");

ws.on("open", () => {
  console.log("✅ Conectado ao Veadotube");
  ws.send(
    "nodes:" +
      JSON.stringify({
        event: "payload",
        type: "stateEvents",
        id: "mini",
        payload: { event: "listen" },
      })
  );
});

function trocarAvatar(stateId) {
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    console.log("❌ WebSocket não conectado");
    return;
  }

  const msg = {
    event: "payload",
    type: "stateEvents",
    id: "mini", // o node padrão do Veadotube Mini
    payload: { event: "set", state: stateId },
  };

  ws.send("nodes:" + JSON.stringify(msg));
  console.log(`🎭 Avatar trocado para ${stateId}`);
}

// === CONEXÃO COM TWITCH ===
const client = new tmi.Client({
  options: { debug: true },
  identity: {
    username: TWITCH_USERNAME,
    password: TWITCH_OAUTH,
  },
  channels: [TWITCH_CHANNEL],
});

client.connect();

client.on("message", (channel, tags, message) => {
  // Teste manual no chat (ex: !avatar Sapo Natal)
  if (message.startsWith("!avatar ")) {
    const nome = message.replace("!avatar ", "").trim();
    const id = AVATAR_MAP[nome.toLowerCase()];
    if (id) trocarAvatar(id);
  }
});

client.on("redeem", (channel, username, rewardType, tags, message) => {
  const rewardTitle = tags["custom-reward-title"];
  const id = AVATAR_MAP[rewardTitle];
  if (id) trocarAvatar(id);
});
