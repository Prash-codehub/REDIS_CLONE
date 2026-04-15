<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Protocol-TCP-blue?style=for-the-badge" alt="TCP" />
  <img src="https://img.shields.io/badge/Storage-In--Memory-red?style=for-the-badge" alt="In-Memory" />
  <img src="https://img.shields.io/badge/License-ISC-green?style=for-the-badge" alt="License" />
</p>

# 🔥 Obsidian Redis

> A Redis clone built from scratch in Node.js — no dependencies, pure implementation.

A lightweight, high-performance, in-memory key-value data store that implements core Redis functionality over a raw TCP server. Built as a deep-dive into how Redis works under the hood — from the LRU eviction algorithm to append-only file persistence.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🖥️ **TCP Server** | Raw TCP server on port `6380` — no HTTP, no frameworks |
| 💾 **In-Memory Store** | `Map`-based key-value storage with O(1) reads/writes |
| ⏰ **TTL Support** | Keys auto-expire with `EX` syntax, cleaned up via background sweep |
| 🧠 **LRU Eviction** | Doubly-linked list + HashMap implementation (textbook LRU) |
| 📝 **AOF Persistence** | Append-Only File for crash recovery — survives restarts |
| 📡 **Pub/Sub** | Real-time publish/subscribe messaging across clients |
| 🔌 **CLI Client** | Interactive command-line client over TCP |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT (cli.js)                        │
│                    TCP Connection :6380                      │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────────┐
│                    TCP SERVER (tcpServer.js)                  │
│              Accepts connections, routes commands             │
└────────┬──────────────────┬───────────────────┬──────────────┘
         │                  │                   │
         ▼                  ▼                   ▼
┌────────────────┐ ┌────────────────┐  ┌────────────────┐
│  PARSER        │ │  STORE         │  │  PUB/SUB       │
│  parser.js     │ │  store.js      │  │  pubsub.js     │
│                │ │                │  │                │
│  Tokenizes &   │ │  SET/GET/DEL   │  │  SUBSCRIBE     │
│  parses Redis  │ │  with TTL      │  │  PUBLISH       │
│  commands      │ │  support       │  │  channels      │
└────────────────┘ └───────┬────────┘  └────────────────┘
                           │
                    ┌──────┴──────┐
                    │             │
                    ▼             ▼
            ┌────────────┐ ┌──────────────┐
            │  LRU CACHE │ │ PERSISTENCE  │
            │  lru.js    │ │ persistence  │
            │            │ │   .js        │
            │ Doubly-LL  │ │              │
            │ + HashMap  │ │ AOF append   │
            │ eviction   │ │ + replay     │
            └────────────┘ └──────┬───────┘
                                  │
                                  ▼
                          ┌──────────────┐
                          │ appendonly   │
                          │   .aof      │
                          │ (on disk)   │
                          └──────────────┘
```

---

## 🚀 Quick Start

```bash
# Clone the repo
git clone https://github.com/Prash-codehub/REDIS_CLONE.git
cd REDIS_CLONE

# Start the server
node src/index.js
# → TCP Server running on port 6380

# In another terminal — start the CLI client
node client/cli.js
# → Connected to server
```

---

## 📖 Supported Commands

### Key-Value Operations

```bash
# Store a key
SET name prashant
# → OK

# Retrieve a key
GET name
# → prashant

# Delete a key
DEL name
# → 1

# Set with expiry (seconds)
SET session abc123 EX 60
# → OK  (key expires in 60 seconds)
```

### Pub/Sub Messaging

```bash
# Terminal 1: Subscribe to a channel
SUBSCRIBE notifications
# → Subscribed to notifications

# Terminal 2: Publish a message
PUBLISH notifications "Hello World"
# → Delivered to 1 subscribers

# Terminal 1 receives:
# → MESSAGE notifications Hello World
```

---

## 📁 Project Structure

```
obsidian_redis/
├── src/
│   ├── index.js                 # Entry point — loads AOF & starts server
│   ├── core/
│   │   ├── store.js             # Key-value store with TTL & LRU
│   │   ├── lru.js               # LRU cache (doubly-linked list + map)
│   │   ├── persistence.js       # AOF write & replay logic
│   │   └── pubsub.js            # Pub/Sub channel management
│   ├── parser/
│   │   └── parser.js            # Command tokenizer & parser
│   └── server/
│       └── tcpServer.js         # Raw TCP server & command router
├── client/
│   └── cli.js                   # Interactive TCP CLI client
├── data/
│   └── appendonly.aof           # Append-only persistence file
└── package.json
```

---

## 🧠 How It Works — Technical Deep Dive

### LRU Eviction

The LRU cache uses a **doubly-linked list + HashMap** — the same approach used by real Redis and commonly asked in coding interviews.

```
Most Recent                              Least Recent
   HEAD ←→ [key3] ←→ [key1] ←→ [key5] ←→ TAIL
                                           ↑
                                     evicted first
```

- **`GET`** or **`SET`** an existing key → move it to the head (most recent)
- **Cache full + new key** → evict the tail node (least recent)
- **All operations are O(1)** thanks to the HashMap for direct node access

### AOF Persistence

Every write command (`SET`, `DEL`) is appended to `data/appendonly.aof`:

```
SET name prashant
SET session abc123 EX 60
DEL session
```

On server restart, the AOF file is replayed line-by-line to rebuild the in-memory state — exactly how Redis's AOF persistence works.

### TTL Expiry

Keys with `EX` get a timestamp stored in an expiry map. Two cleanup mechanisms:

1. **Lazy expiry** — checked on `GET` (if expired, delete & return null)
2. **Active sweep** — background `setInterval` every 5 seconds scans and purges expired keys

This mirrors Redis's hybrid expiry strategy.

---

## 🔧 Technical Details

| Property | Value |
|---|---|
| **Language** | Node.js (vanilla, zero dependencies) |
| **Protocol** | Raw TCP sockets (`net` module) |
| **Port** | `6380` |
| **Persistence** | AOF (Append-Only File) |
| **Eviction** | LRU with configurable limit |
| **Module System** | CommonJS |

---

## 🛣️ Roadmap

- [ ] `KEYS *` — list all stored keys
- [ ] `EXISTS` — check if a key exists
- [ ] `TTL` — get remaining time-to-live
- [ ] `INCR` / `DECR` — atomic counters
- [ ] `LPUSH` / `RPUSH` / `LRANGE` — list data structures
- [ ] `HSET` / `HGET` — hash maps
- [ ] `PING` / `PONG` — health checks
- [ ] RESP protocol support (connect with real `redis-cli`)
- [ ] AOF compaction / rewrite
- [ ] RDB snapshotting

---

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the ISC License.

---

<p align="center">
  Built with ❤️ to understand how Redis works under the hood.
</p>
