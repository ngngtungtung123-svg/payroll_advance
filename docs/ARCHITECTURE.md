# Payroll Advance Protocol Architecture

## Overview

Payroll Advance Protocol is a production-ready Stellar Soroban MVP for earned wage access.

The product lets an employee request a portion of salary they have already earned but not yet received. The employer reviews the request, approves or rejects it, disburses the approved advance, and recovers the amount from the next payroll run.

This is not a peer-to-peer lending protocol. There is no pooled liquidity, no collateral, and no interest. Every flow is anchored to one employer and one employee relationship.

## Problem

Employees often face short-term cash-flow gaps before payday.

Traditional options such as payday loans or credit-card cash advances can be expensive, slow, and difficult to audit.

Employers also need control over how much cash goes out, who receives it, and how the advance is recovered during payroll.

## Solution

Payroll Advance Protocol records salary advance requests, approvals, disbursements, recoveries, employee records, and audit history through a Soroban smart contract on Stellar Testnet.

Employees can request an advance based on earned wages.

Employers can register employees, update earned wages, approve requests, reject requests, disburse approved advances, and recover disbursed advances from payroll.

## Why Stellar

Stellar is a strong fit because payroll and salary access need fast, low-cost, transparent financial records.

Soroban smart contracts provide programmable workflow logic, public verification, event-based tracking, and a path toward future payroll streams and cross-border salary payments.

## System Architecture

Employee / Employer / Payroll Operator
  -> React Frontend Dashboard
  -> Backend API
  -> Soroban Smart Contract on Stellar Testnet

## Smart Contract Layer

Location: contracts/payroll_advance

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

## Frontend Layer

Location: frontend

The frontend is a React and Vite dashboard with wallet connection, contract action workspace, transaction status, employee cards, advance request cards, protocol metrics, user feedback, wallet interaction proof, analytics, and responsive layout.

Important files:
- frontend/src/App.tsx
- frontend/src/App.css
- frontend/src/contractConfig.ts
- frontend/src/services/contract.ts
- frontend/src/services/api.ts
- frontend/src/services/analytics.ts

## Backend Layer

Location: server

The backend is an Express API for health checks, runtime config, contract function coverage, payroll stats, wallet interactions, feedback, analytics, and product readiness.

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

## Deployment Architecture

Frontend target: Vercel, Netlify, or similar static hosting.

Backend target: Railway, Render, or similar Node.js hosting.

Smart contract target: Stellar Testnet.

## Repository Structure

- contracts/payroll_advance
- frontend
- server
- scripts
- docs
- .github/workflows
- vercel.json
- railway.toml
- Procfile
- README.md
