const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../../data/appendonly.aof');
function appendCommand(command) {
  console.log("WRITING TO FILE:", command); // 🔥 ADD THIS
  fs.appendFileSync(filePath, command + '\n');
}

function loadFromFile(store, parseCommand) {
  if (!fs.existsSync(filePath)) return;

  const data = fs.readFileSync(filePath, 'utf-8');
  const lines = data.split('\n');

  for (let line of lines) {
    if (!line.trim()) continue;

    const parsed = parseCommand(line);

    if (parsed.command === "SET") {
      store.set(parsed.key, parsed.value, parsed.ttl, true);
    }

    if (parsed.command === "DEL") {
      store.del(parsed.key);
    }
  }
}

module.exports = { appendCommand, loadFromFile };