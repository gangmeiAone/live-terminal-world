const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const os = require("os");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static("public"));

let visitorCount = 0;
let messages = [];

function getSystemStats() {
    return {
        uptime: os.uptime(),
        memory: (os.freemem() / 1024 / 1024).toFixed(2),
        platform: os.platform()
    };
}

wss.on("connection", (ws) => {
    visitorCount++;

    ws.send(JSON.stringify({
        type: "init",
        visitors: visitorCount,
        messages: messages
    }));

    ws.on("message", (message) => {
        const data = JSON.parse(message);

        if (data.type === "chat") {
            messages.push(data.message);

            if (messages.length > 50) {
                messages.shift();
            }

            broadcast({
                type: "chat",
                message: data.message
            });
        }
    });

    ws.on("close", () => {
        visitorCount--;
    });
});

function broadcast(data) {
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
        }
    });
}

setInterval(() => {
    broadcast({
        type: "stats",
        stats: getSystemStats()
    });
}, 5000);

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log("Server running on port " + PORT);
});
