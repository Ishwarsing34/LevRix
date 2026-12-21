import { useEffect, useState } from "react"

interface OrderBookData {
    bids: [string, string][];
    asks: [string, string][];
    symbol: string;
    timestamp: number;
}

interface WsState {
    messages: string[];
    orderBook: OrderBookData | null;
    isConnected: boolean;
}

const WS_URL = "wss://ws.backpack.exchange/";

// One WebSocket shared by every component that calls useWs.
let state: WsState = { messages: [], orderBook: null, isConnected: false };
const listeners = new Set<(s: WsState) => void>();
let ws: WebSocket | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

function setState(patch: Partial<WsState>) {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener(state));
}

function handleMessage(raw: string) {
    let data;
    try {
        data = JSON.parse(raw);
    } catch (error) {
        console.error("Failed to parse WebSocket message:", error);
        return;
    }

    // Subscription confirmations
    if (data.id && data.result) return;

    if (data.error) {
        console.error("WebSocket error:", data.error);
        return;
    }

    if (data.stream) {
        if (data.stream.includes("trade") && data.data) {
            setState({ messages: [raw, ...state.messages.slice(0, 99)] });
        } else if (data.stream.includes("depth") || data.stream.includes("orderbook")) {
            const symbol = data.stream.split(".")[1] || "BTC_USDC";
            let bids = [];
            let asks = [];

            if (data.data) {
                bids = data.data.bids || data.data.b || [];
                asks = data.data.asks || data.data.a || [];
            } else if (data.bids || data.asks) {
                bids = data.bids || [];
                asks = data.asks || [];
            }

            // Empty update: keep the last known order book instead of showing fake prices
            if (bids.length === 0 && asks.length === 0) return;

            setState({ orderBook: { bids, asks, symbol, timestamp: Date.now() } });
        }
    } else if (data.bids || data.asks || (data.data && (data.data.bids || data.data.asks))) {
        const bids = data.bids || (data.data && data.data.bids) || [];
        const asks = data.asks || (data.data && data.data.asks) || [];
        setState({ orderBook: { bids, asks, symbol: "BTC_USDC", timestamp: Date.now() } });
    }
}

function connect() {
    if (ws) return;
    try {
        const socket = new WebSocket(WS_URL);
        ws = socket;

        socket.onopen = () => {
            setState({ isConnected: true });
            socket.send(JSON.stringify({ method: "SUBSCRIBE", params: ["trade.BTC_USDC"], id: 1 }));
            socket.send(JSON.stringify({ method: "SUBSCRIBE", params: ["depth.BTC_USDC"], id: 2 }));
        };

        socket.onmessage = (event) => handleMessage(event.data);

        socket.onclose = () => {
            if (ws === socket) ws = null;
            setState({ isConnected: false });
            // Reconnect only while some component is still using the feed
            if (listeners.size > 0 && !reconnectTimer) {
                reconnectTimer = setTimeout(() => {
                    reconnectTimer = null;
                    if (listeners.size > 0) connect();
                }, 3000);
            }
        };

        socket.onerror = () => {
            setState({ isConnected: false });
        };
    } catch (error) {
        console.error("Failed to connect to WebSocket:", error);
        ws = null;
        setState({ isConnected: false });
        if (!reconnectTimer) {
            reconnectTimer = setTimeout(() => {
                reconnectTimer = null;
                if (listeners.size > 0) connect();
            }, 3000);
        }
    }
}

function disconnect() {
    if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
    }
    if (ws) {
        const socket = ws;
        ws = null;
        socket.close();
    }
}

export const useWs = () => {
    const [snapshot, setSnapshot] = useState<WsState>(state);

    useEffect(() => {
        listeners.add(setSnapshot);
        setSnapshot(state);
        connect();

        return () => {
            listeners.delete(setSnapshot);
            if (listeners.size === 0) disconnect();
        };
    }, []);

    return snapshot;
}
