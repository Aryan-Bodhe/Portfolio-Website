# Shortcuts for the everyday commands. `make` on its own lists them.
# The npm scripts in package.json stay the source of truth; this file only wraps them.

PORT      ?= 4321
URL       := http://127.0.0.1:$(PORT)
# Review screenshots: `make shots` saves to the next free .screens/rNN, at these widths.
VIEWPORTS ?= 390,768,1440
NEXT_ROUND = r$(shell n=$$(ls .screens 2>/dev/null | sed -n 's/^r\([0-9][0-9]*\)$$/\1/p' | sort -n | tail -1); echo $$(( $${n:-0} + 1 )))
ROUND     ?= $(NEXT_ROUND)

.DEFAULT_GOAL := help
.PHONY: help install dev build preview drafts stop status check test verify art shots og icons clean

help: ## List the commands
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "} {printf "  make %-9s %s\n", $$1, $$2}'

install: ## Install dependencies exactly as locked
	npm ci

dev: ## Development server with live reload (port 4321)
	npx astro dev --port $(PORT)

build: ## Static build into dist/
	npm run build

preview: build ## Build, then serve dist/ in the background until `make stop`
	npx astro preview --port $(PORT)
	@echo "Open $(URL)"

drafts: ## Like `make preview`, with journal drafts included (never deploy this build)
	SHOW_DRAFTS=1 npm run build
	npx astro preview --port $(PORT)
	@echo "Open $(URL)/journal"

stop: ## Stop the background preview server
	npx astro preview stop

status: ## Is the preview server running?
	npx astro preview status

check: ## Type-check .astro and .ts files
	npx astro check

test: build ## Playwright and axe tests against a fresh build
	npx playwright test

verify: check test ## Everything a branch must pass before it is pushed

art: ## Redraw the hero backdrops from scripts/data/
	npm run art

og: ## Re-render the share cards (public/og.png, public/og/<project>.png) from the running preview
	node scripts/og.mjs $(URL)

icons: ## Redraw favicon.ico, the touch icon and the app icons from public/favicon.svg
	node scripts/icons.mjs

shots: ## Screenshots of a running preview: make shots [VIEWPORTS=390,1440] [ROUND=r30]
	VIEWPORTS=$(VIEWPORTS) node scripts/shoot.mjs $(URL) .screens/$(ROUND)

clean: ## Remove build output and caches (dist/, .astro/, test results)
	rm -rf dist .astro test-results playwright-report
