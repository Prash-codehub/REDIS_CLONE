const net = require('net');

const client = net.createConnection({ port: 6380 }, () => {
  console.log('Connected to server');

  process.stdin.on('data', (data) => {
    client.write(data.toString());
  });
});

client.on('data', (data) => {
  console.log('Response:', data.toString());
});

client.on('end', () => {
  console.log('Disconnected from server');
});