# Makefile — Siga Norte
# Run frontend and backend commands from the repo root.

FRONTEND_DIR := frontend
BACKEND_DIR := backend

.PHONY: help install dev dev-all build start lint test backend-install backend-dev db-up

help: ## Show available commands
	@echo "Siga Norte — available commands:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  make %-18s %s\n", $$1, $$2}'

install: ## Install frontend dependencies
	cd $(FRONTEND_DIR) && npm install

backend-install: ## Install backend dependencies in the Python virtualenv
	cd $(BACKEND_DIR) && .venv/bin/pip install -r requirements.txt

dev: ## Start the Next.js dev server
	cd $(FRONTEND_DIR) && npm run dev

backend-dev: ## Start the FastAPI dev server
	cd $(BACKEND_DIR) && .venv/bin/uvicorn app.main:app --reload --port 8001

dev-all: ## Start backend and frontend dev servers together
	@echo "Starting backend on :8001 and frontend on :3000..."
	@cd $(BACKEND_DIR) && .venv/bin/uvicorn app.main:app --reload --port 8001 & \
	BACKEND_PID=$$!; \
	cd $(FRONTEND_DIR) && npm run dev; \
	kill $$BACKEND_PID 2>/dev/null || true

db-up: ## Start the local PostgreSQL container
	cd $(BACKEND_DIR) && docker compose up -d

build: ## Build the frontend for production
	cd $(FRONTEND_DIR) && npm run build

start: ## Serve the production build
	cd $(FRONTEND_DIR) && npm run start

lint: ## Run ESLint
	cd $(FRONTEND_DIR) && npm run lint

test: ## Run backend tests (requires make db-up)
	cd $(BACKEND_DIR) && .venv/bin/pytest -v
