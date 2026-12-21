import { WebSocket } from "ws";
import { redis } from "@repo/redis";

const url = "wss://ws.backpack.exchange";

console.log("Starting Price Poller service on port 3003");

redis.on("connect", () => {
  console.log("connected to redis");
});

redis.on("error", (err) => {
  console.log("error connecting to redis", err);
});

function connect() {
  const ws = new WebSocket(url);

  ws.on("open", () => {
    const subscribeMessage = {
      method: "SUBSCRIBE",
      params: ["bookTicker.BTC_USDC"],
      id: 1,
    };
    ws.send(JSON.stringify(subscribeMessage));
  });

  ws.on("message", async (message) => {
    try {
      const data = JSON.parse(message.toString());
      await redis.xadd(
        "engine-stream",
        "MAXLEN", "~", 10000,
        "*",
        "data",
        JSON.stringify({ kind: "price-update", payload: data })
      );
    } catch (e) {
      console.log(e);
    }
  });

  ws.on("error", (err) => {
    console.log("websocket error", err);
  });

  ws.on("close", () => {
    console.log("websocket closed, reconnecting in 3s...");
    setTimeout(connect, 3000);
  });
}

connect();
