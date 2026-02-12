const wsProtocol = location.protocol === "https:" ? "wss:" : "ws:";
const ws = new WebSocket(`${wsProtocol}//${location.host}`);

const statsDiv = document.getElementById("stats");
const visitorsDiv = document.getElementById("visitors");
const messagesDiv = document.getElementById("messages");

ws.onmessage = function(event) {
    const data = JSON.parse(event.data);

    if (data.type === "init") {
        visitorsDiv.innerText = "Visitors: " + data.visitors;
        data.messages.forEach(addMessage);
    }

    if (data.type === "chat") {
        addMessage(data.message);
    }

    if (data.type === "stats") {
        statsDiv.innerText =
            "Uptime: " + data.stats.uptime +
            " | Free Memory: " + data.stats.memory + " MB" +
            " | Platform: " + data.stats.platform;
    }
};

function sendMessage() {
    const input = document.getElementById("messageInput");
    const message = input.value;
    ws.send(JSON.stringify({
        type: "chat",
        message: message
    }));
    input.value = "";
}

function addMessage(msg) {
    const div = document.createElement("div");
    div.innerText = "> " + msg;
    messagesDiv.appendChild(div);
}
