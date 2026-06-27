# Payroll Advance Protocol

Production-ready Stellar Soroban MVP for earned wage access, employer approval, salary advance disbursement, and payroll recovery.

## Overview

Payroll Advance Protocol is a Stellar Testnet dApp that lets an employee request a portion of salary they have already earned but not yet received.

The employer reviews every request, approves or rejects it, disburses the approved advance, and recovers the amount from the next payroll run.

This is not a peer-to-peer lending protocol. There is no pooled liquidity, no collateral, and no interest. Every flow is anchored to one employer and one employee relationship.

## Problem

Employees often face short-term cash-flow gaps before payday.

Examples include medical bills, family emergencies, rent deposits, travel costs, or other urgent expenses.

Traditional options such as payday loans and credit-card cash advances can be expensive, slow, or hard to audit.

Employers also need a clear way to control how much cash goes out, who receives it, and how the advance is recovered during payroll.

## Solution

Payroll Advance Protocol records the salary advance lifecycle on Stellar Testnet through a Soroban smart contract.

Employees can:

- request an advance based on earned wages
- cancel a pending request
- view request status

Employers can:

- register employees
- update earned wages
- approve or reject requests
- disburse approved advances
- recover disbursed advances from payroll
- review audit records and protocol stats

## Why Stellar

Stellar is a strong fit because payroll and earned wage access need fast, low-cost, and transparent financial records.

Soroban smart contracts provide:

- programmable payroll workflow logic
- public verification on Stellar Testnet
- low-cost transaction execution
- event-based tracking
- fast confirmation
- a path toward recurring payroll streams and cross-border salary payments

## Target Users

- Employees with short-term cash-flow needs before payday
- Employers managing salary advance requests
- Payroll operators tracking advance recovery
- Remote work platforms paying international workers
- Builders learning Soroban payroll and fintech architecture

## Level 4 Product Scope

This repository is structured as a production-ready MVP with:

- custom Soroban smart contract
- React dashboard frontend
- backend API service
- payroll advance lifecycle coverage
- product validation and feedback flow
- analytics and monitoring section
- wallet interaction tracking
- mobile responsive UI
- CI/CD workflow
- deployment configuration
- architecture and quality documentation

## Smart Contract

Location:

    contracts/payroll_advance

Main write functions:

- initialize
- register_employee
- update_earned_wages
- request_advance
- approve_advance
- reject_advance
- cancel_request
- disburse_advance
- recover_from_payroll

Main read functions:

- get_employee
- get_advance_request
- get_audit_record
- get_audit_count
- get_stats
- get_config

Main data structures:

- PlatformConfig
- EmployeeRecord
- AdvanceRequest
- AuditRecord
- ProtocolStats
- DataKey
- PayrollError

## Frontend

Location:

    frontend

The frontend is a React and Vite dashboard with:

- wallet connection flow
- contract runtime card
- payroll metric cards
- contract action workspace
- transaction status panel
- employee salary records
- advance request lifecycle cards
- earned wage advance limit display
- user feedback form
- wallet interaction proof section
- analytics and monitoring summary
- responsive layout for mobile screens

Important files:

- frontend/src/App.tsx
- frontend/src/App.css
- frontend/src/contractConfig.ts
- frontend/src/services/contract.ts
- frontend/src/services/api.ts
- frontend/src/services/analytics.ts

## Backend

Location:

    server

The backend is an Express API for product validation and operational support.

Endpoints:

- GET /health
- GET /api/config
- GET /api/functions
- GET /api/stats
- GET /api/interactions
- POST /api/interactions
- GET /api/feedback
- POST /api/feedback
- GET /api/analytics
- GET /api/product-readiness

## Tech Stack

- Stellar Soroban
- Rust
- soroban-sdk
- React
- TypeScript
- Vite
- Express
- Node.js
- Vitest
- GitHub Actions
- Vercel deployment config
- Railway deployment config

## Repository Structure

    payroll_advance
    ├── contracts
    │   └── payroll_advance
    ├── frontend
    ├── server
    ├── scripts
    ├── docs
    ├── .github
    │   └── workflows
    ├── vercel.json
    ├── railway.toml
    ├── Procfile
    ├── Cargo.toml
    ├── Cargo.lock
    └── README.md

## Local Requirements

Recommended versions:

- Node.js 24.x
- npm 11.x
- Rust 1.96.x
- Cargo 1.96.x
- Stellar CLI 27.x
- Rust target wasm32v1-none

Install Rust target if needed:

    rustup target add wasm32v1-none

## Run Smart Contract Locally

From the project root:

    cargo fmt
    cargo test --workspace
    cargo build --workspace --target wasm32v1-none --release
    stellar contract build

Expected result:

- contract tests pass
- WASM release build succeeds
- Stellar contract build completes

## Run Frontend Locally

    cd frontend
    npm ci
    npm run dev

Build frontend:

    npm run type-check
    npm run build
    npm test

## Run Backend Locally

    cd server
    npm ci
    npm run dev

Build backend:

    npm run type-check
    npm run build
    npm test
    npm start

Default backend URL:

    http://localhost:8787

Health check:

    http://localhost:8787/health

## Local Level 4 Verification

Run the full local verification script:

    .\scripts\verify-level4.ps1

The script checks:

- required files
- Rust formatting
- smart contract tests
- WASM release build
- Stellar contract build
- frontend install
- frontend type-check
- frontend build
- frontend tests
- backend install
- backend type-check
- backend build
- backend tests
- public documentation terms

## Deployment

Frontend deployment config:

    vercel.json

Backend deployment config:

    railway.toml
    Procfile

Frontend target:

- Vercel
- Netlify
- similar static hosting

Backend target:

- Railway
- Render
- similar Node.js hosting

Smart contract target:

- Stellar Testnet

## Contract Configuration

Frontend contract config is stored in:

    frontend/src/contractConfig.ts

After deploying the Soroban contract, update:

    contractId: UPDATE_AFTER_DEPLOY

with the deployed Stellar Testnet contract ID.

## Documentation

Additional docs:

- docs/ARCHITECTURE.md
- docs/QUALITY_AND_DEPLOYMENT.md

## Quality Checklist

- Custom Soroban contract logic
- Contract tests
- Frontend dashboard
- Backend API
- Backend tests
- Loading, success, and error states
- Product feedback collection
- Analytics and monitoring section
- Wallet interaction tracking
- CI/CD workflow
- Deployment configuration
- Mobile responsive UI
- Complete README documentation

## Current Status

Local verification is designed to validate:

- smart contract
- frontend
- backend
- docs
- deployment configuration
- CI/CD configuration

## Submission Notes

Before final submission, confirm:

- GitHub Actions latest run is green
- README is visible on GitHub
- contract deployment address is updated if deployment is required
- live demo link is added if required
- demo video link is prepared if required
- proof of wallet interactions is collected if required
- user feedback summary is prepared if required
- GitHub contributors are correct

## Contract Integration Evidence

Frontend contract integration files:
- frontend/src/contract.ts
- frontend/src/services/contract.ts
- frontend/src/contractConfig.ts

Frontend Stellar SDK packages:
- @stellar/stellar-sdk
- @stellar/stellar-sdk/rpc

Mapped Soroban contract methods:
- initialize
- register_employee
- update_earned_wages
- request_advance
- approve_advance
- reject_advance
- cancel_request
- disburse_advance
- recover_from_payroll
- get_employee
- get_advance_request
- get_audit_record
- get_audit_count
- get_stats
- get_config

Detailed mapping document:
- docs/CONTRACT_INTEGRATION.md
