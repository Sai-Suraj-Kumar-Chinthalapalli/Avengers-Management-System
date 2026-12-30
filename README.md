# Avengers Management API

<div align="center">

**A S.H.I.E.L.D.-style REST API for managing heroes, missions, and villains.**

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![REST API](https://img.shields.io/badge/REST-API-6A5ACD?style=for-the-badge)

</div>

---

## Overview

Avengers Management is a small Express REST API that demonstrates resource routing, filtering, validation, middleware, role-based authorization, and in-memory CRUD operations.

The API manages:

- **Avengers** - recruit, inspect, replace, update, filter, activate, deactivate, or remove heroes.
- **Missions** - create missions, filter by status, update progress, and assign active Avengers.
- **Villains** - register villains, filter by threat level, mark them captured, and remove them.

> [!NOTE]
> Data is stored in memory. Restarting the server restores the original Avengers, missions, and villains.

## Features

- RESTful routes for three resources
- JSON request and response bodies
- Request logging middleware
- Role-based route protection
- Power, threat, status, and difficulty validation
- Useful HTTP status codes and JSON error messages
- Query-string filtering
- A catch-all 404 response

## Tech Stack

| Technology | Purpose |
| --- | --- |
| Node.js | JavaScript runtime |
| Express | HTTP server and routing |
| JavaScript | Application logic |
| JSON | API payload format |

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm

### Installation

Clone the repository and enter the project directory:

```bash
git clone <repository-url>
cd avengers-management
```

Install Express and the project dependencies:

```bash
npm install express
npm install
```

### Start the Server

```bash
node index.js
```

The server runs at:

```text
http://localhost:3000
```

## Authorization

Protected operations use the `x-role` request header.

| Role | Access |
| --- | --- |
| `shield-agent` | All mission endpoints |
| `admin` | Delete Avengers and delete/capture villains |

Example:

```bash
curl -H "x-role: shield-agent" http://localhost:3000/api/missions
```

An unrecognized role receives `403 Forbidden`.

## API Reference

Base URL: `http://localhost:3000`

### Avengers

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/avengers` | Public | List all Avengers |
| `GET` | `/api/avengers?minPower=90` | Public | Filter by minimum power |
| `GET` | `/api/avengers/active` | Public | List active Avengers |
| `GET` | `/api/avengers/:id` | Public | Get an Avenger |
| `POST` | `/api/avengers` | Public | Recruit an Avenger |
| `PUT` | `/api/avengers/:id` | Public | Replace an Avenger |
| `PATCH` | `/api/avengers/:id` | Public | Partially update an Avenger |
| `DELETE` | `/api/avengers/:id` | `admin` | Remove an Avenger |

**Avenger fields**

```json
{
  "id": 7,
  "name": "Spider-Man",
  "power": 88,
  "status": "active"
}
```

- `power` must be a number between `0` and `100`.
- `status` must be `active` or `inactive`.
- `name` must be a non-empty string.

**Recruit an Avenger**

```bash
curl -X POST http://localhost:3000/api/avengers \
  -H "Content-Type: application/json" \
  -d '{"id":7,"name":"Spider-Man","power":88,"status":"active"}'
```

**Update an Avenger**

```bash
curl -X PATCH http://localhost:3000/api/avengers/7 \
  -H "Content-Type: application/json" \
  -d '{"power":92,"status":"active"}'
```

**Remove an Avenger**

```bash
curl -X DELETE http://localhost:3000/api/avengers/7 \
  -H "x-role: admin"
```

### Missions

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/missions` | `shield-agent` | List all missions |
| `GET` | `/api/missions?status=pending` | `shield-agent` | Filter by mission status |
| `GET` | `/api/missions/:id` | `shield-agent` | Get a mission |
| `POST` | `/api/missions` | `shield-agent` | Create a mission |
| `PATCH` | `/api/missions/:id/status` | `shield-agent` | Update mission status |
| `POST` | `/api/missions/:id/assign` | `shield-agent` | Assign an active Avenger |
| `DELETE` | `/api/missions/:id` | `shield-agent` | Delete a mission |

**Mission fields**

```json
{
  "id": 104,
  "name": "Defend the Helicarrier",
  "location": "Atlantic Ocean",
  "difficulty": "high",
  "status": "pending"
}
```

- `difficulty` must be `low`, `medium`, `high`, or `extreme`.
- `status` must be `pending`, `ongoing`, or `completed`.

**Create a mission**

```bash
curl -X POST http://localhost:3000/api/missions \
  -H "x-role: shield-agent" \
  -H "Content-Type: application/json" \
  -d '{"id":104,"name":"Defend the Helicarrier","location":"Atlantic Ocean","difficulty":"high","status":"pending"}'
```

**Assign an Avenger**

```bash
curl -X POST http://localhost:3000/api/missions/104/assign \
  -H "x-role: shield-agent" \
  -H "Content-Type: application/json" \
  -d '{"avengerId":1}'
```

### Villains

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/villains` | Public | List all villains |
| `GET` | `/api/villains?minThreat=90` | Public | Filter by minimum threat level |
| `GET` | `/api/villains/wanted` | Public | List uncaptured villains |
| `GET` | `/api/villains/:id` | Public | Get a villain |
| `POST` | `/api/villains` | Public | Register a villain |
| `PATCH` | `/api/villains/:id/capture` | Public | Mark a villain captured |
| `DELETE` | `/api/villains/:id` | `admin` | Remove a villain |

**Villain fields**

```json
{
  "id": 205,
  "name": "Green Goblin",
  "threatLevel": 70,
  "captured": false
}
```

- `threatLevel` must be a number between `0` and `100`.
- `captured` must be a boolean.

**Register a villain**

```bash
curl -X POST http://localhost:3000/api/villains \
  -H "Content-Type: application/json" \
  -d '{"id":205,"name":"Green Goblin","threatLevel":70,"captured":false}'
```

**Mark a villain as captured**

```bash
curl -X PATCH http://localhost:3000/api/villains/205/capture
```

## Responses

Successful operations return JSON. A typical delete or update response includes a confirmation message and the affected resource.

```json
{
  "message": "Avenger details updated successfully",
  "avenger": {
    "id": 1,
    "name": "Iron Man",
    "power": 95,
    "status": "active"
  }
}
```

Validation and resource errors are returned as JSON:

```json
{
  "message": "Avenger not found"
}
```

## HTTP Status Codes

| Status | Meaning |
| --- | --- |
| `200` | Request succeeded |
| `201` | Resource created |
| `400` | Invalid request data |
| `403` | Missing or incorrect role |
| `404` | Resource or endpoint not found |
| `409` | Conflict, such as a duplicate ID or invalid state |

## Project Structure

```text
avengers-management/
├── index.js                 # Express app setup and route mounting
├── package.json
├── data/
│   ├── avengers.js          # In-memory Avenger dataset
│   ├── missions.js          # In-memory mission dataset
│   └── villains.js          # In-memory villain dataset
├── middleware/
│   ├── authorization.js     # Role authorization middleware
│   └── logger.js            # Request logging middleware
└── routes/
    ├── avengerRoutes.js
    ├── missionRoutes.js
    └── villainRoutes.js
```

## Development Notes

- The server listens on port `3000`.
- Every request is logged to the terminal.
- There is currently no database or persistent storage.
- There is currently no automated test script configured.
- Restarting `index.js` resets all in-memory changes.
