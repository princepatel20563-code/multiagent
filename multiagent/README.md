# 🛡️ Multi-Agent Phishing Detection Engine

A high-performance, multi-agent AI system for detecting phishing attempts using Google's Gemini 2.0 Flash and Bun runtime.

## 🏗️ Architecture

The system uses three specialized agents working in concert:

1. **URL Inspector Agent** - Analyzes URLs for technical indicators
2. **Linguistic Analyst Agent** - Detects social engineering in content
3. **Lead Orchestrator Agent** - Coordinates workflow and synthesizes findings

Plus specialized tools:
- **URL Analyzer** - Decomposes URLs, checks entropy, TLD reputation
- **Content Forensics** - NLP analysis for manipulation tactics
- **Statistics Engine** - Bayesian risk scoring

## 🚀 Quick Start

### Prerequisites
- Bun installed (https://bun.sh)
- Google AI Studio API key

### Installation

```bash
# Clone repository
git clone <repository-url>
cd phishing-detector-multiagent

# Install dependencies
bun install

# Copy environment variables
cp .env.example .env

# Edit .env and add your Google API key