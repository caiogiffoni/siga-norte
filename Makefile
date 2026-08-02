# Makefile — Siga Norte
# Run all frontend commands from the repo root.

FRONTEND_DIR := frontend

.PHONY: help install dev build start lint

help: ## Show available commands
	@echo "Siga Norte — available commands:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  make %-10s %s\n", $$1, $$2}'

install: ## Install frontend dependencies
	cd $(FRONTEND_DIR) && npm install

dev: ## Start the Next.js dev server
	cd $(FRONTEND_DIR) && npm run dev

build: ## Build the frontend for production
	cd $(FRONTEND_DIR) && npm run build

start: ## Serve the production build
	cd $(FRONTEND_DIR) && npm run start

lint: ## Run ESLint
	cd $(FRONTEND_DIR) && npm run lint
