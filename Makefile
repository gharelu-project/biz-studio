.PHONY: hostinger-logs logs deploy help install build run stop clean
PORT ?= 19106

help:  ## List common commands
	@echo 'make run              Restart and rebuild the local service'
	@echo 'make deploy           Deploy the committed revision to staging'
	@echo 'make hostinger-logs   Follow staging logs (Ctrl+C to stop)'

install:  ## Install the locked dependencies
	npm ci

build:  ## Build the frontend from scratch
	rm -rf dist
	npm run build

run: stop build  ## Restart the Vite development server with a fresh build
	npm run dev -- --port $(PORT)

stop:  ## Stop the process listening on the Studio port
	@pids=$$(lsof -nP -t -iTCP:$(PORT) -sTCP:LISTEN); \
	if [ -n "$$pids" ]; then kill -TERM $$pids; fi

clean:  ## Remove the frontend build
	rm -rf dist

logs:  ## Follow studio staging logs on the VPS (Ctrl+C to stop)
	@ssh root@187.127.167.194 'cd /root/dev-easy-your-biz-repo/dev-easybiz && docker compose logs -f --tail=100 studio'

deploy:  ## Deploy the current committed revision to staging
	@../hostinger-infra/gharelu-infra/scripts/deploy-service.sh studio .

hostinger-logs: logs  ## Follow Hostinger logs
