.DEFAULT_GOAL := help
.PHONY: help install ci dev start build dist preview test test-watch lint lint-types lint-eslint format check clean clean-all deploy release-patch release-minor release-major snippets

PORT ?= 8080
DIST_DIR := dist
# Deploy target for rsync, e.g. user@host:/var/www/qr.husky-dev.me
DEPLOY_TARGET ?=

help: ## Show available commands
	@awk 'BEGIN {FS = ":.*##"} /^[a-zA-Z_-]+:.*##/ {printf "  \033[36m%-16s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

## Setup

install: ## Install dependencies
	npm install

ci: ## Clean install from lockfile
	npm ci

node_modules: package.json package-lock.json
	npm install
	@touch node_modules

## Development

dev: node_modules ## Run dev server with HMR (PORT=8080)
	PORT=$(PORT) npm run dev

start: dev ## Alias for dev

## Build

build: node_modules ## Production build into dist/
	npm run dist

dist: build ## Alias for build

preview: build ## Serve the production build locally (PORT=8080)
	npx --yes serve $(DIST_DIR) -l $(PORT)

## Quality

test: node_modules ## Run tests
	npm test

test-watch: node_modules ## Run tests in watch mode
	npm test -- --watch

lint: node_modules ## Type check + ESLint
	npm run lint

lint-types: node_modules ## Type check only
	npm run lint:types

lint-eslint: node_modules ## ESLint only
	npm run lint:eslint

format: node_modules ## Format sources with Prettier
	npm run lint:format

check: lint test ## Lint and test

## Deploy

deploy: check build ## Lint, test, build and rsync dist/ to DEPLOY_TARGET
	@test -n "$(DEPLOY_TARGET)" || (echo "DEPLOY_TARGET is not set (e.g. make deploy DEPLOY_TARGET=user@host:/var/www/site)"; exit 1)
	rsync -avz --delete $(DIST_DIR)/ $(DEPLOY_TARGET)

release-patch: ## Bump patch version and tag
	npm run version:patch

release-minor: ## Bump minor version and tag
	npm run version:minor

release-major: ## Bump major version and tag
	npm run version:major

## Misc

snippets: ## Regenerate VS Code snippets
	npm run snippets

clean: ## Remove build output
	rm -rf $(DIST_DIR)

clean-all: clean ## Remove build output and node_modules
	rm -rf node_modules
