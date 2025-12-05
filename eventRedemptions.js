import fetch from "node-fetch";
import WebSocket from "ws";

// === CONFIGURAÇÕES ===
const TWITCH_CHANNEL_ID = ""; // meu id twitch
const TWITCH_CLIENT_ID = "";
const TWITCH_ACCESS_TOKEN = "ia6vu4u8ftmf2eh0t68g4syxuul3cc"; //access token para channel:read:redemptions
const AVATAR_MAP = {
  "sapo normal": "defaultFrog",
  "sapo vampiro": "vampireFrog",
  "sapo valorant": "valorantFrog",
  "sapo hollow knight": "knightFrog",
  "sapo paiaço": "clownFrog",
  "sapo doente": "sickFrog",
  "sapo vampiro doente": "vampireSick",
  "sapo noel": "santaFrog",
  "sapinha 1": "frogirl1",
  "sapinha 2": "frogirl2",
  "sapinha 3": "frogirl3",
  "sapo sapinha": "frogirl4",
  "sapinha vampira": "frogirlVampire",
};

// === CONEXÃO COM VEADOTUBE ===
const veado = new WebSocket("ws://127.0.0.1:55555?n=Script");

veado.on("open", () => {
  console.log(
    "✅ Conectado ao Veadotube ==========================================="
  );
  veado.send(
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
  if (!veado || veado.readyState !== WebSocket.OPEN) {
    console.log(
      "❌ WebSocket não conectado ao Veadotube ==========================================="
    );
    return;
  }

  const msg = {
    event: "payload",
    type: "stateEvents",
    id: "mini",
    payload: { event: "set", state: stateId },
  };

  veado.send("nodes:" + JSON.stringify(msg));
  console.log(`🎭 Avatar trocado para ${stateId} ✅`);
}

// === CONEXÃO COM TWITCH EVENTSUB ===
const twitchWS = new WebSocket("wss://eventsub.wss.twitch.tv/ws");

twitchWS.on("message", async (raw) => {
  const data = JSON.parse(raw);

  switch (data.metadata.message_type) {
    case "session_welcome":
      console.log(
        "✅ Conectado ao EventSub da Twitch ==========================================="
      );
      const sessionId = data.payload.session.id;
      await fetch("https://api.twitch.tv/helix/eventsub/subscriptions", {
        method: "POST",
        headers: {
          "Client-ID": TWITCH_CLIENT_ID,
          Authorization: `Bearer ${TWITCH_ACCESS_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: "channel.channel_points_custom_reward_redemption.add",
          version: "1",
          condition: { broadcaster_user_id: TWITCH_CHANNEL_ID },
          transport: { method: "websocket", session_id: sessionId },
        }),
      });
      console.log("📡 Subscrito aos eventos de resgate!");
      break;

    case "notification":
      if (
        data.payload.subscription.type ===
        "channel.channel_points_custom_reward_redemption.add"
      ) {
        const event = data.payload.event;
        const reward = event.reward.title.toLowerCase();
        console.log(`💬 ${event.user_name} resgatou: ${reward}`);
        const avatarId = AVATAR_MAP[reward];
        if (avatarId) trocarAvatar(avatarId);
        else console.log("⚠️ Recompensa não mapeada:", reward);
      }
      break;

    case "session_keepalive":
      // manter conexão viva
      break;

    case "session_reconnect":
      console.log("🔁 Twitch pediu reconexão, conectando novamente...");
      twitchWS = new WebSocket(data.payload.session.reconnect_url);
      break;
  }
});
