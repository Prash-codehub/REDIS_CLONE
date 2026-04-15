const startServer = require('./server/tcpServer');
const store = require('./core/store');
const parseCommand = require('./parser/parser');
const { loadFromFile } = require('./core/persistence');

// 🔥 load previous data
loadFromFile(store, parseCommand);

startServer(6380);