.PHONY: help install build run stop clean
PORT ?= 19106

help:  ## List local development commands
	@grep -E '^[a-z-]+:.*##' $(MAKEFILE_LIST) | awk -F ':.*## ' '{printf "  make %-8s %s\n", $$1, $$2}'

install:  ## Install the locked dependencies
	npm ci

build:  ## Build the frontend
	npm run build

run:  ## Start the Vite development server
	npm run dev -- --port $(PORT)

stop:  ## Stop the process listening on the Studio port
	@pids=$$(lsof -nP -t -iTCP:$(PORT) -sTCP:LISTEN); \
	if [ -n "$$pids" ]; then kill -TERM $$pids; fi

clean:  ## Remove the frontend build
	rm -rf dist
