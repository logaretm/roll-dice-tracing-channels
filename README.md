# Roll Dice OpenTelemetry with Tracing Channels

A demonstration project showcasing how to use Node.js **Tracing Channels** (Diagnostics Channel) for OpenTelemetry instrumentation. This project implements custom instrumentation for a simple dice-rolling application without modifying the core library code.

## 🎯 What This Project Demonstrates

This project shows how to:

- Use Node.js **Tracing Channels** (`diagnostics_channel`) to emit telemetry data
- Build custom OpenTelemetry instrumentation using Tracing Channels
- Create a reusable instrumentation helper for binding OTEL spans to tracing channels
- Instrument a library without modifying its core code
- Set up OpenTelemetry SDK with OTLP exporters
- Build a monorepo with multiple packages demonstrating separation of concerns

## 🏗️ Project Structure

This is a **pnpm workspace** monorepo with the following packages:

```
packages/
├── dice-roll/           # Core dice rolling library
├── otel-tc/             # Imaginary "@opentelemetry/tracing-channel" pkg
├── otel-dice-roll/      # OpenTelemetry instrumentation for dice-roll
└── service/             # Express web service that uses dice-roll
```

### Package Overview

#### `dice-roll`

The core library that implements dice rolling functionality. It emits tracing events using Node.js Tracing Channels but has **no OpenTelemetry dependencies**. This demonstrates how 3rd party authors could offer a thin low overhead API for consumption by interested parties (diagnostics, logging, etc...)

**Key Features:**

- Emits tracing channel events for `dice.roll` and `dice.prepare` operations
- Uses `tracingChannel.tracePromise()` to wrap async operations
- Exports channel names and type definitions for "instrumenters".

#### `otel-tc`

A reusable utility package that provides `onChannelStartSpan()` - a helper function that simplifies binding OpenTelemetry spans to tracing channel lifecycle events.

This is imagining an API that opentelemetry should expose for providers so that they can propagate the context correctly, otherwise the spans won't have the correct parent-child relationships, or sometimes they can be lost completely from the root span.

We should come up with a better way to prepare a tracing channel for context propagation.

**Key Features:**

- Binds OTEL context to a tracing channel
- Automatically propagates span context through async operations
- Reduces boilerplate in custom instrumentations

See https://github.com/open-telemetry/opentelemetry-js/issues/6088 and https://github.com/logaretm/otel-tracing-channel/ for more details on the issue and solutions.

#### `otel-dice-roll`

Represents OTEL first party plugin that instruments the `dice-roll` library.

**Key Features:**

- Subscribes to `dice.roll` and `dice.prepare` tracing channels
- Creates OTEL spans with relevant attributes
- Handles span lifecycle (start, end, error)
- Demonstrates custom instrumentation without modifying library code

#### `service`

An Express web application that uses the `dice-roll` library. It represents the user using `dice-roll` which is fully instrumented by OTEL via tracing channels.

It also demonstrates the user setting up a small logging module for `dice-roll` by listening themselves for the tracing channel events.

**Key Features:**

- Express server with `/roll` endpoint
- OpenTelemetry SDK setup with OTLP exporter
- Auto-instrumentation for HTTP, Express, and other Node.js libraries
- Custom instrumentation initialization

## 🚀 Getting Started

### Prerequisites

- Node.js 24+ (for Running .ts files directly)
- pnpm (package manager)
- An OpenTelemetry collector or compatible backend or just use the `ConsoleSpanExporter`.

### Installation

```bash
# Install dependencies
pnpm install
```

### Configuration

The service automatically switches between trace exporters based on the presence of the `OTLP_ENDPOINT` environment variable:

- **Console Exporter** (default): If no environment variable is set, traces are printed to the console
- **OTLP HTTP Exporter**: If `OTLP_ENDPOINT` is set, traces are sent to that endpoint

#### Using Console Exporter (Default)

```bash
pnpm start
```

Traces will be printed to the console - great for development and debugging!

#### Using OTLP HTTP Exporter

Create a `.env` file in the project root or set the environment variable:

```bash
# .env
OTLP_ENDPOINT=http://localhost:3000/api/v1/traces
```

Or set it inline:

```bash
OTLP_ENDPOINT=http://localhost:4318/v1/traces pnpm start
```

> **Note**: The project uses Node.js built-in `--env-file` flag to automatically load `.env` files from the project root.

### Running the Service

```bash
# Start the service
pnpm start
```

The service will start on `http://localhost:8080`

### Testing

1. Open your browser to `http://localhost:8080`
2. Click "Roll Dice" to trigger a dice roll
3. Check your OpenTelemetry backend to see the traces with nested spans:
   - HTTP request span (auto-instrumented)
   - `roll-dice` span with attributes for min/max values
   - `prepare-dice` spans (2 nested spans for preparing min and max values)

## 📊 Trace Structure

When you roll the dice, you'll see traces with this structure:

```
HTTP GET /roll
└── roll-dice (min=1, max=6)
    ├── prepare-dice (number=1)
    └── prepare-dice (number=6)
```

### Project Scripts

- `pnpm start` - Start the service
- `pnpm dev` - Start the service (alias)
- `pnpm format` - Format all code with Prettier

## 📚 Additional Resources

- [Node.js Diagnostics Channel Documentation](https://nodejs.org/api/diagnostics_channel.html)
- [OpenTelemetry JavaScript Documentation](https://opentelemetry.io/docs/instrumentation/js/)
- [OTLP Specification](https://opentelemetry.io/docs/specs/otlp/)
- [Creating Custom Instrumentation](https://opentelemetry.io/docs/instrumentation/js/instrumentation/)

## 📝 License

MIT

## 👤 Author

Abdelrahman Awad

---

**Note**: This is a demonstration project for educational purposes. In production, you'd want to add error handling, configuration management, and proper testing.
